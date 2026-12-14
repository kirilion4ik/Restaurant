import { Router } from 'express'
import express from 'express'
import { randomBytes } from 'node:crypto'
import { writeFile, unlink } from 'node:fs/promises'
import path from 'node:path'
import { db } from '../db.js'
import { requireAdmin } from '../auth.js'
import { str, int, bool, money, localized, slug, oneOf, HttpError } from '../validate.js'
import { DISH_FIELDS, loc, ORDER_STATUSES, RESERVATION_STATUSES } from '../sql.js'
import { UPLOAD_DIR } from '../app.js'

export const adminRoutes = Router()
adminRoutes.use(requireAdmin)

const id = (req) => int(req.params, 'id', { min: 1 })

adminRoutes.get('/stats', async (_req, res) => {
  const totals = (await db.query(
    `SELECT count(*)::int AS orders,
            COALESCE(sum(total) FILTER (WHERE status <> 'cancelled'), 0)::numeric(12,2) AS revenue,
            count(*) FILTER (WHERE status = 'pending')::int AS pending_orders,
            (SELECT count(*)::int FROM dishes) AS dishes,
            (SELECT count(*)::int FROM reservations WHERE status = 'pending') AS pending_reservations
       FROM orders`)).rows[0]
  const latest = await db.query(
    `SELECT id, first_name, last_name, status, total, created_at FROM orders ORDER BY created_at DESC LIMIT 8`)
  const popular = await db.query(
    `SELECT d.id, ${loc('name', 'd')} AS name, sum(i.quantity)::int AS sold
       FROM order_items i JOIN orders o ON o.id = i.order_id JOIN dishes d ON d.id = i.dish_id
      WHERE o.status <> 'cancelled' GROUP BY d.id ORDER BY sold DESC LIMIT 5`)
  res.json({ ...totals, latest: latest.rows, popular: popular.rows })
})

// Categories
adminRoutes.get('/categories', async (_req, res) => {
  const { rows } = await db.query(
    `SELECT c.id, c.slug, ${loc('name', 'c')} AS name, ${loc('description', 'c')} AS description, c.sort_order, c.is_active,
            (SELECT count(*)::int FROM dishes d WHERE d.category_id = c.id) AS dish_count
       FROM categories c ORDER BY c.sort_order, c.id`)
  res.json(rows)
})

function categoryBody(b) {
  return [slug(b), ...localized(b, 'name', { min: 1, max: 80 }), ...localized(b, 'description', { max: 300 }),
    int(b, 'sort_order', { min: 0, max: 9999 }), bool(b, 'is_active')]
}

adminRoutes.post('/categories', async (req, res) => {
  const { rows } = await db.query(
    `INSERT INTO categories (slug, name_lv, name_ru, name_en, description_lv, description_ru, description_en, sort_order, is_active)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id`, categoryBody(req.body))
  res.status(201).json(rows[0])
})

adminRoutes.put('/categories/:id', async (req, res) => {
  const { rowCount, affectedRows } = await db.query(
    `UPDATE categories SET slug=$2, name_lv=$3, name_ru=$4, name_en=$5, description_lv=$6, description_ru=$7,
            description_en=$8, sort_order=$9, is_active=$10 WHERE id=$1`, [id(req), ...categoryBody(req.body)])
  if (!(rowCount ?? affectedRows)) throw new HttpError(404, 'not_found')
  res.status(204).end()
})

adminRoutes.delete('/categories/:id', async (req, res) => {
  await db.query('DELETE FROM categories WHERE id = $1', [id(req)])
  res.status(204).end()
})

// Dishes
adminRoutes.get('/dishes', async (_req, res) => {
  const { rows } = await db.query(
    `SELECT ${DISH_FIELDS}, ${loc('name', 'c')} AS category_name FROM dishes d JOIN categories c ON c.id = d.category_id
      ORDER BY c.sort_order, d.sort_order, d.id`)
  res.json(rows)
})

adminRoutes.get('/dishes/:id', async (req, res) => {
  const { rows } = await db.query(`SELECT ${DISH_FIELDS} FROM dishes d WHERE d.id = $1`, [id(req)])
  if (!rows[0]) throw new HttpError(404, 'not_found')
  res.json(rows[0])
})

const ALLERGENS = ['gluten', 'milk', 'egg', 'fish', 'nuts', 'soy', 'celery', 'mustard', 'sesame', 'crustaceans']

function dishBody(b) {
  const allergens = Array.isArray(b.allergens) ? b.allergens : []
  if (allergens.some((a) => !ALLERGENS.includes(a))) throw new HttpError(400, 'invalid_field', { field: 'allergens' })
  return [int(b, 'category_id', { min: 1 }), slug(b), str(b, 'sku', { min: 2, max: 32 }),
    ...localized(b, 'name', { min: 1, max: 120 }), ...localized(b, 'description', { max: 1000 }),
    money(b, 'price'), int(b, 'weight_g', { min: 1, max: 5000, optional: true }), [...new Set(allergens)],
    bool(b, 'is_vegetarian'), bool(b, 'is_available'), bool(b, 'is_featured'), int(b, 'sort_order', { min: 0, max: 9999 })]
}

adminRoutes.post('/dishes', async (req, res) => {
  const { rows } = await db.query(
    `INSERT INTO dishes (category_id, slug, sku, name_lv, name_ru, name_en, description_lv, description_ru, description_en,
       price, weight_g, allergens, is_vegetarian, is_available, is_featured, sort_order)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16) RETURNING id`, dishBody(req.body))
  res.status(201).json(rows[0])
})

adminRoutes.put('/dishes/:id', async (req, res) => {
  const r = await db.query(
    `UPDATE dishes SET category_id=$2, slug=$3, sku=$4, name_lv=$5, name_ru=$6, name_en=$7, description_lv=$8,
       description_ru=$9, description_en=$10, price=$11, weight_g=$12, allergens=$13, is_vegetarian=$14,
       is_available=$15, is_featured=$16, sort_order=$17, updated_at=now() WHERE id=$1`, [id(req), ...dishBody(req.body)])
  if (!(r.rowCount ?? r.affectedRows)) throw new HttpError(404, 'not_found')
  res.status(204).end()
})

// Quick edits from the dish list: price and availability only.
adminRoutes.patch('/dishes/:id', async (req, res) => {
  const sets = []
  const params = [id(req)]
  if ('price' in req.body) { params.push(money(req.body, 'price')); sets.push(`price = $${params.length}`) }
  if ('is_available' in req.body) { params.push(bool(req.body, 'is_available')); sets.push(`is_available = $${params.length}`) }
  if (!sets.length) throw new HttpError(400, 'invalid_field', { field: 'body' })
  await db.query(`UPDATE dishes SET ${sets.join(', ')}, updated_at = now() WHERE id = $1`, params)
  res.status(204).end()
})

adminRoutes.delete('/dishes/:id', async (req, res) => {
  const { rows } = await db.query('DELETE FROM dish_images WHERE dish_id = $1 RETURNING path', [id(req)])
  await db.query('DELETE FROM dishes WHERE id = $1', [id(req)])
  await Promise.all(rows.map((r) => unlink(path.join(UPLOAD_DIR, r.path)).catch(() => {})))
  res.status(204).end()
})

const IMAGE_TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }
const MAGIC = { jpg: [0xff, 0xd8, 0xff], png: [0x89, 0x50, 0x4e, 0x47], webp: [0x52, 0x49, 0x46, 0x46] }

adminRoutes.post('/dishes/:id/images',
  express.raw({ type: Object.keys(IMAGE_TYPES), limit: '5mb' }),
  async (req, res) => {
    const ext = IMAGE_TYPES[req.headers['content-type']]
    const buf = req.body
    if (!ext || !Buffer.isBuffer(buf) || !MAGIC[ext].every((b, i) => buf[i] === b)) {
      throw new HttpError(400, 'invalid_image')
    }
    const dishId = id(req)
    const exists = await db.query('SELECT 1 FROM dishes WHERE id = $1', [dishId])
    if (!exists.rows[0]) throw new HttpError(404, 'not_found')
    const name = `${dishId}-${randomBytes(8).toString('hex')}.${ext}`
    await writeFile(path.join(UPLOAD_DIR, name), buf)
    const { rows } = await db.query(
      `INSERT INTO dish_images (dish_id, path, sort_order)
       VALUES ($1, $2, (SELECT COALESCE(max(sort_order) + 1, 0) FROM dish_images WHERE dish_id = $1))
       RETURNING id, '/uploads/' || path AS url`, [dishId, name])
    res.status(201).json(rows[0])
  })

adminRoutes.delete('/images/:id', async (req, res) => {
  const { rows } = await db.query('DELETE FROM dish_images WHERE id = $1 RETURNING path', [id(req)])
  if (rows[0]) await unlink(path.join(UPLOAD_DIR, rows[0].path)).catch(() => {})
  res.status(204).end()
})

// Orders
adminRoutes.get('/orders', async (req, res) => {
  const params = []
  let where = ''
  if (ORDER_STATUSES.includes(req.query.status)) {
    params.push(req.query.status)
    where = 'WHERE o.status = $1'
  }
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1)
  const { rows } = await db.query(
    `SELECT o.id, o.first_name, o.last_name, o.phone, o.status, o.total, o.created_at, dm.code AS delivery_method,
            count(*) OVER()::int AS total_count
       FROM orders o JOIN delivery_methods dm ON dm.id = o.delivery_method_id ${where}
      ORDER BY o.created_at DESC LIMIT 25 OFFSET ${(page - 1) * 25}`, params)
  res.json({ items: rows, total: rows[0]?.total_count ?? 0, page, per_page: 25 })
})

adminRoutes.get('/orders/:id', async (req, res) => {
  const { rows } = await db.query(
    `SELECT o.*, dm.code AS delivery_method, ${loc('name', 'dm')} AS delivery_name, pm.code AS payment_method,
            ${loc('name', 'pm')} AS payment_name,
            (SELECT json_agg(i ORDER BY i.id) FROM order_items i WHERE i.order_id = o.id) AS items
       FROM orders o JOIN delivery_methods dm ON dm.id = o.delivery_method_id JOIN payment_methods pm ON pm.id = o.payment_method_id
      WHERE o.id = $1`, [id(req)])
  if (!rows[0]) throw new HttpError(404, 'not_found')
  res.json(rows[0])
})

adminRoutes.patch('/orders/:id', async (req, res) => {
  const r = await db.query('UPDATE orders SET status = $2, updated_at = now() WHERE id = $1',
    [id(req), oneOf(req.body, 'status', ORDER_STATUSES)])
  if (!(r.rowCount ?? r.affectedRows)) throw new HttpError(404, 'not_found')
  res.status(204).end()
})

// Reservations
adminRoutes.get('/reservations', async (req, res) => {
  const upcoming = req.query.scope !== 'past'
  const { rows } = await db.query(
    `SELECT * FROM reservations WHERE reserved_at ${upcoming ? '>=' : '<'} date_trunc('day', now())
      ORDER BY reserved_at ${upcoming ? 'ASC' : 'DESC'} LIMIT 200`)
  res.json(rows)
})

adminRoutes.patch('/reservations/:id', async (req, res) => {
  await db.query('UPDATE reservations SET status = $2 WHERE id = $1',
    [id(req), oneOf(req.body, 'status', RESERVATION_STATUSES)])
  res.status(204).end()
})

// Customers
adminRoutes.get('/customers', async (_req, res) => {
  const { rows } = await db.query(
    `SELECT u.id, u.email, u.first_name, u.last_name, u.phone, u.created_at, r.name AS role,
            count(o.id)::int AS orders, COALESCE(sum(o.total) FILTER (WHERE o.status <> 'cancelled'), 0)::numeric(12,2) AS spent
       FROM users u JOIN roles r ON r.id = u.role_id LEFT JOIN orders o ON o.user_id = u.id
      GROUP BY u.id, r.name ORDER BY u.created_at DESC`)
  res.json(rows)
})

adminRoutes.get('/customers/:id', async (req, res) => {
  const user = (await db.query(
    'SELECT id, email, first_name, last_name, phone, created_at FROM users WHERE id = $1', [id(req)])).rows[0]
  if (!user) throw new HttpError(404, 'not_found')
  const orders = await db.query('SELECT id, status, total, created_at FROM orders WHERE user_id = $1 ORDER BY created_at DESC', [user.id])
  const addresses = await db.query('SELECT street, city, postal_code FROM addresses WHERE user_id = $1', [user.id])
  res.json({ ...user, orders: orders.rows, addresses: addresses.rows })
})

// Site content
adminRoutes.get('/settings', async (_req, res) => {
  const { rows } = await db.query('SELECT key, value FROM site_settings')
  res.json(Object.fromEntries(rows.map((r) => [r.key, r.value])))
})

const lang = (b, f, opts) => Object.fromEntries(['lv', 'ru', 'en'].map((l, i) => [l, localized(b, f, opts)[i]]))

const SETTINGS = {
  contacts: (b) => ({
    demo: bool(b, 'demo'),
    name: str(b, 'name', { min: 1, max: 80 }),
    address: str(b, 'address', { min: 3, max: 200 }),
    phone: str(b, 'phone', { min: 5, max: 32 }),
    email: str(b, 'email', { min: 3, max: 200 }),
    hours: lang(b, 'hours', { min: 1, max: 120 }),
    map_url: str(b, 'map_url', { max: 500 })
  }),
  home: (b) => ({
    hero_title: lang(b, 'hero_title', { min: 1, max: 120 }),
    hero_text: lang(b, 'hero_text', { max: 400 }),
    about_title: lang(b, 'about_title', { min: 1, max: 120 }),
    about_text: lang(b, 'about_text', { max: 3000 })
  })
}

adminRoutes.put('/settings/:key', async (req, res) => {
  const parse = SETTINGS[req.params.key]
  if (!parse) throw new HttpError(404, 'not_found')
  const value = parse(req.body)
  if (value.map_url && !/^https:\/\//.test(value.map_url)) throw new HttpError(400, 'invalid_field', { field: 'map_url' })
  await db.query(
    'INSERT INTO site_settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value',
    [req.params.key, JSON.stringify(value)])
  res.json(value)
})

// Delivery and payment methods
adminRoutes.get('/methods', async (_req, res) => {
  const delivery = await db.query(`SELECT id, code, ${loc('name')} AS name, price, min_order, requires_address, is_active FROM delivery_methods ORDER BY sort_order`)
  const payment = await db.query(`SELECT id, code, ${loc('name')} AS name, requires_integration, is_active FROM payment_methods ORDER BY sort_order`)
  res.json({ delivery: delivery.rows, payment: payment.rows })
})

adminRoutes.put('/delivery-methods/:id', async (req, res) => {
  await db.query(
    `UPDATE delivery_methods SET name_lv=$2, name_ru=$3, name_en=$4, price=$5, min_order=$6, is_active=$7 WHERE id=$1`,
    [id(req), ...localized(req.body, 'name', { min: 1, max: 120 }), money(req.body, 'price'), money(req.body, 'min_order'), bool(req.body, 'is_active')])
  res.status(204).end()
})

adminRoutes.put('/payment-methods/:id', async (req, res) => {
  const active = bool(req.body, 'is_active')
  const pm = (await db.query('SELECT requires_integration FROM payment_methods WHERE id = $1', [id(req)])).rows[0]
  if (!pm) throw new HttpError(404, 'not_found')
  if (active && pm.requires_integration) throw new HttpError(400, 'integration_required')
  await db.query('UPDATE payment_methods SET name_lv=$2, name_ru=$3, name_en=$4, is_active=$5 WHERE id=$1',
    [id(req), ...localized(req.body, 'name', { min: 1, max: 120 }), active])
  res.status(204).end()
})
