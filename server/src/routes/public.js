import { Router } from 'express'
import { db } from '../db.js'
import { DISH_FIELDS, loc } from '../sql.js'

export const publicRoutes = Router()

publicRoutes.get('/settings', async (_req, res) => {
  const { rows } = await db.query(`SELECT key, value FROM site_settings WHERE key IN ('contacts', 'home')`)
  res.json(Object.fromEntries(rows.map((r) => [r.key, r.value])))
})

publicRoutes.get('/categories', async (_req, res) => {
  const { rows } = await db.query(
    `SELECT c.id, c.slug, ${loc('name', 'c')} AS name, ${loc('description', 'c')} AS description,
            (SELECT count(*)::int FROM dishes d WHERE d.category_id = c.id AND d.is_available) AS dish_count
       FROM categories c WHERE c.is_active ORDER BY c.sort_order, c.id`)
  res.json(rows)
})

const SORTS = {
  menu: 'c.sort_order, d.sort_order, d.id',
  price_asc: 'd.price, d.id',
  price_desc: 'd.price DESC, d.id'
}

publicRoutes.get('/dishes', async (req, res) => {
  const where = ['c.is_active']
  const params = []
  if (typeof req.query.category === 'string' && req.query.category) {
    params.push(req.query.category)
    where.push(`c.slug = $${params.length}`)
  }
  if (typeof req.query.q === 'string' && req.query.q.trim()) {
    params.push(`%${req.query.q.trim().slice(0, 80).replace(/[%_\\]/g, '\\$&')}%`)
    const p = `$${params.length}`
    where.push(`(d.name_lv ILIKE ${p} OR d.name_ru ILIKE ${p} OR d.name_en ILIKE ${p}
              OR d.description_lv ILIKE ${p} OR d.description_ru ILIKE ${p} OR d.description_en ILIKE ${p} OR d.sku ILIKE ${p})`)
  }
  if (req.query.featured === '1') where.push('d.is_featured AND d.is_available')
  if (req.query.vegetarian === '1') where.push('d.is_vegetarian')
  const order = SORTS[req.query.sort] || SORTS.menu
  const { rows } = await db.query(
    `SELECT ${DISH_FIELDS}, c.slug AS category_slug
       FROM dishes d JOIN categories c ON c.id = d.category_id
      WHERE ${where.join(' AND ')} ORDER BY ${order}`, params)
  res.json(rows)
})

publicRoutes.get('/dishes/:slug', async (req, res) => {
  const { rows } = await db.query(
    `SELECT ${DISH_FIELDS}, c.slug AS category_slug, ${loc('name', 'c')} AS category_name
       FROM dishes d JOIN categories c ON c.id = d.category_id
      WHERE d.slug = $1 AND c.is_active`, [req.params.slug])
  if (!rows[0]) return res.status(404).json({ error: 'not_found' })
  const related = await db.query(
    `SELECT ${DISH_FIELDS}, c.slug AS category_slug
       FROM dishes d JOIN categories c ON c.id = d.category_id
      WHERE d.category_id = $1 AND d.id <> $2 AND d.is_available
      ORDER BY d.is_featured DESC, d.sort_order LIMIT 4`, [rows[0].category_id, rows[0].id])
  res.json({ ...rows[0], related: related.rows })
})

publicRoutes.get('/checkout-options', async (_req, res) => {
  const delivery = await db.query(
    `SELECT code, ${loc('name')} AS name, price, min_order, requires_address
       FROM delivery_methods WHERE is_active ORDER BY sort_order`)
  const payment = await db.query(
    `SELECT code, ${loc('name')} AS name
       FROM payment_methods WHERE is_active AND NOT requires_integration ORDER BY sort_order`)
  res.json({ delivery: delivery.rows, payment: payment.rows })
})
