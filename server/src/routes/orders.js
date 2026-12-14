import { Router } from 'express'
import { db } from '../db.js'
import { str, email, phone, int, HttpError } from '../validate.js'
import { LOCALES } from '../sql.js'
import { rateLimit } from '../auth.js'

export const orderRoutes = Router()

orderRoutes.post('/orders', rateLimit(20, 15 * 60e3), async (req, res) => {
  const b = req.body
  const locale = LOCALES.includes(b.locale) ? b.locale : 'lv'
  const customer = {
    first: str(b, 'first_name', { min: 1, max: 80 }),
    last: str(b, 'last_name', { min: 1, max: 80 }),
    phone: phone(b),
    email: email(b),
    comment: str(b, 'comment', { max: 1000 })
  }
  const rawItems = Array.isArray(b.items) ? b.items : []
  if (!rawItems.length || rawItems.length > 30) throw new HttpError(400, 'invalid_field', { field: 'items' })
  const qty = new Map()
  for (const it of rawItems) {
    const id = int(it, 'dish_id', { min: 1 })
    qty.set(id, int(it, 'quantity', { min: 1, max: 50 }))
  }

  const order = await db.tx(async (tx) => {
    const dm = (await tx.query(
      'SELECT id, price, min_order, requires_address FROM delivery_methods WHERE code = $1 AND is_active',
      [String(b.delivery_method)])).rows[0]
    if (!dm) throw new HttpError(400, 'invalid_field', { field: 'delivery_method' })
    const pm = (await tx.query(
      'SELECT id, requires_integration FROM payment_methods WHERE code = $1 AND is_active', [String(b.payment_method)])).rows[0]
    if (!pm) throw new HttpError(400, 'invalid_field', { field: 'payment_method' })
    // Online payment needs a provider integration that is not configured yet.
    if (pm.requires_integration) throw new HttpError(400, 'payment_not_configured')
    const address = dm.requires_address ? str(b, 'address', { min: 5, max: 300 }) : null

    const ids = [...qty.keys()]
    const available = await tx.query(
      `SELECT d.id FROM dishes d JOIN categories c ON c.id = d.category_id
        WHERE d.id = ANY($1::int[]) AND d.is_available AND c.is_active`, [ids])
    if (available.rows.length !== ids.length) {
      const ok = new Set(available.rows.map((r) => r.id))
      throw new HttpError(409, 'dish_unavailable', { ids: ids.filter((id) => !ok.has(id)) })
    }

    const { rows } = await tx.query(
      `INSERT INTO orders (user_id, first_name, last_name, phone, email, delivery_method_id, payment_method_id,
                           address, comment, subtotal, delivery_price, total, locale)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,0,$10,0,$11) RETURNING id`,
      [req.user?.id ?? null, customer.first, customer.last, customer.phone, customer.email, dm.id, pm.id,
        address, customer.comment, dm.price, locale])
    const orderId = rows[0].id
    await tx.query(
      `INSERT INTO order_items (order_id, dish_id, name, unit_price, quantity, line_total)
       SELECT $1, d.id, d.name_${locale}, d.price, x.quantity, d.price * x.quantity
         FROM unnest($2::int[], $3::int[]) AS x(dish_id, quantity) JOIN dishes d ON d.id = x.dish_id`,
      [orderId, ids, ids.map((id) => qty.get(id))])
    const totals = (await tx.query(
      `UPDATE orders o SET subtotal = s.sum, total = s.sum + o.delivery_price
         FROM (SELECT sum(line_total) AS sum FROM order_items WHERE order_id = $1) s
        WHERE o.id = $1 RETURNING o.id, o.status, o.subtotal, o.delivery_price, o.total, o.created_at, (s.sum < $2::numeric) AS below_min`,
      [orderId, dm.min_order])).rows[0]
    if (totals.below_min) throw new HttpError(400, 'below_min_order', { min_order: dm.min_order })
    delete totals.below_min
    if (req.user) {
      await tx.query('DELETE FROM cart_items WHERE cart_id IN (SELECT id FROM carts WHERE user_id = $1)', [req.user.id])
    }
    return totals
  })
  res.status(201).json(order)
})

export const reservationRoutes = Router()

// Opening hours for bookings, Riga time. shortcut: fixed hours, move to site_settings if they start changing.
const FIRST_SLOT = 12
const LAST_SLOT = 21

reservationRoutes.post('/reservations', rateLimit(10, 15 * 60e3), async (req, res) => {
  const b = req.body
  const when = str(b, 'reserved_at', { min: 16, max: 16 })
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:(00|30)$/.test(when)) throw new HttpError(400, 'invalid_field', { field: 'reserved_at' })
  const check = (await db.query(
    `SELECT ($1::timestamp AT TIME ZONE 'Europe/Riga') AS at,
            ($1::timestamp AT TIME ZONE 'Europe/Riga') > now() + interval '1 hour' AS future,
            ($1::timestamp AT TIME ZONE 'Europe/Riga') < now() + interval '60 days' AS near,
            extract(hour FROM $1::timestamp)::int AS hour`, [when])).rows[0]
  if (!check.future || !check.near || check.hour < FIRST_SLOT || check.hour > LAST_SLOT) {
    throw new HttpError(400, 'invalid_field', { field: 'reserved_at' })
  }
  const { rows } = await db.query(
    `INSERT INTO reservations (user_id, name, phone, email, guests, reserved_at, comment)
     VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id, status, reserved_at, guests`,
    [req.user?.id ?? null, str(b, 'name', { min: 1, max: 120 }), phone(b), email(b),
      int(b, 'guests', { min: 1, max: 20 }), check.at, str(b, 'comment', { max: 1000 })])
  res.status(201).json(rows[0])
})

