import { Router } from 'express'
import { db } from '../db.js'
import { hashPassword, verifyPassword, createSession, destroySession, requireUser, rateLimit } from '../auth.js'
import { str, email, phone, int, HttpError } from '../validate.js'

export const accountRoutes = Router()

const publicUser = (u) => u && {
  id: u.id, email: u.email, first_name: u.first_name, last_name: u.last_name, phone: u.phone, role: u.role
}

accountRoutes.post('/auth/register', rateLimit(10, 15 * 60e3), async (req, res) => {
  const mail = email(req.body)
  const password = str(req.body, 'password', { min: 8, max: 200 })
  const first = str(req.body, 'first_name', { min: 1, max: 80 })
  const last = str(req.body, 'last_name', { max: 80 })
  const tel = req.body.phone ? phone(req.body) : ''
  const exists = await db.query('SELECT 1 FROM users WHERE email = $1', [mail])
  if (exists.rows[0]) throw new HttpError(409, 'email_taken')
  const { rows } = await db.query(
    `INSERT INTO users (email, password_hash, first_name, last_name, phone) VALUES ($1,$2,$3,$4,$5)
     RETURNING id, email, first_name, last_name, phone, 'customer' AS role`,
    [mail, await hashPassword(password), first, last, tel])
  await createSession(res, rows[0].id)
  res.status(201).json(publicUser(rows[0]))
})

accountRoutes.post('/auth/login', rateLimit(10, 15 * 60e3), async (req, res) => {
  const mail = email(req.body)
  const password = str(req.body, 'password', { min: 1, max: 200 })
  const { rows } = await db.query(
    `SELECT u.*, r.name AS role FROM users u JOIN roles r ON r.id = u.role_id WHERE u.email = $1`, [mail])
  if (!rows[0] || !(await verifyPassword(password, rows[0].password_hash))) {
    throw new HttpError(401, 'invalid_credentials')
  }
  await createSession(res, rows[0].id)
  res.json(publicUser(rows[0]))
})

accountRoutes.post('/auth/logout', async (req, res) => {
  await destroySession(req, res)
  res.status(204).end()
})

accountRoutes.get('/auth/me', (req, res) => res.json(publicUser(req.user)))

accountRoutes.patch('/account', requireUser, async (req, res) => {
  const { rows } = await db.query(
    `UPDATE users SET first_name = $2, last_name = $3, phone = $4 WHERE id = $1
     RETURNING id, email, first_name, last_name, phone`,
    [req.user.id, str(req.body, 'first_name', { min: 1, max: 80 }), str(req.body, 'last_name', { max: 80 }),
      req.body.phone ? phone(req.body) : ''])
  res.json({ ...publicUser(rows[0]), role: req.user.role })
})

accountRoutes.get('/account/orders', requireUser, async (req, res) => {
  const { rows } = await db.query(
    `SELECT o.id, o.status, o.total, o.created_at, dm.code AS delivery_method,
            (SELECT json_agg(json_build_object('name', i.name, 'quantity', i.quantity, 'line_total', i.line_total) ORDER BY i.id)
               FROM order_items i WHERE i.order_id = o.id) AS items
       FROM orders o JOIN delivery_methods dm ON dm.id = o.delivery_method_id
      WHERE o.user_id = $1 ORDER BY o.created_at DESC`, [req.user.id])
  res.json(rows)
})

accountRoutes.get('/account/reservations', requireUser, async (req, res) => {
  const { rows } = await db.query(
    `SELECT id, guests, reserved_at, status, comment FROM reservations
      WHERE user_id = $1 ORDER BY reserved_at DESC`, [req.user.id])
  res.json(rows)
})

accountRoutes.get('/account/addresses', requireUser, async (req, res) => {
  const { rows } = await db.query(
    'SELECT id, street, city, postal_code, is_default FROM addresses WHERE user_id = $1 ORDER BY is_default DESC, id', [req.user.id])
  res.json(rows)
})

accountRoutes.post('/account/addresses', requireUser, async (req, res) => {
  const { rows } = await db.query(
    `INSERT INTO addresses (user_id, street, city, postal_code, is_default)
     VALUES ($1, $2, $3, $4, NOT EXISTS (SELECT 1 FROM addresses WHERE user_id = $1))
     RETURNING id, street, city, postal_code, is_default`,
    [req.user.id, str(req.body, 'street', { min: 3, max: 200 }), str(req.body, 'city', { min: 1, max: 80 }),
      str(req.body, 'postal_code', { max: 16 })])
  res.status(201).json(rows[0])
})

accountRoutes.delete('/account/addresses/:id', requireUser, async (req, res) => {
  await db.query('DELETE FROM addresses WHERE id = $1 AND user_id = $2', [int(req.params, 'id', { min: 1 }), req.user.id])
  res.status(204).end()
})

// The browser keeps the cart in localStorage; signed-in users also get it saved here so it follows them across devices.
accountRoutes.get('/cart', requireUser, async (req, res) => {
  const { rows } = await db.query(
    `SELECT ci.dish_id, ci.quantity FROM cart_items ci JOIN carts c ON c.id = ci.cart_id
      JOIN dishes d ON d.id = ci.dish_id WHERE c.user_id = $1 AND d.is_available`, [req.user.id])
  res.json(rows)
})

accountRoutes.put('/cart', requireUser, async (req, res) => {
  const items = Array.isArray(req.body.items) ? req.body.items.slice(0, 50) : []
  const parsed = items.map((it) => ({ dish_id: int(it, 'dish_id', { min: 1 }), quantity: int(it, 'quantity', { min: 1, max: 50 }) }))
  await db.tx(async (tx) => {
    const { rows } = await tx.query(
      `INSERT INTO carts (user_id) VALUES ($1) ON CONFLICT (user_id) DO UPDATE SET updated_at = now() RETURNING id`, [req.user.id])
    const cartId = rows[0].id
    await tx.query('DELETE FROM cart_items WHERE cart_id = $1', [cartId])
    if (parsed.length) {
      await tx.query(
        `INSERT INTO cart_items (cart_id, dish_id, quantity)
         SELECT $1, x.dish_id, max(x.quantity) FROM unnest($2::int[], $3::int[]) AS x(dish_id, quantity)
           JOIN dishes d ON d.id = x.dish_id GROUP BY x.dish_id`,
        [cartId, parsed.map((p) => p.dish_id), parsed.map((p) => p.quantity)])
    }
  })
  res.status(204).end()
})
