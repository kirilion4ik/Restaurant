import { test, before } from 'node:test'
import assert from 'node:assert/strict'

process.env.PGLITE_DIR = 'memory://'
const { seed } = await import('../src/seed.js')
const { createApp } = await import('../src/app.js')

let base
before(async () => {
  await seed()
  const server = createApp().listen(0)
  base = `http://127.0.0.1:${server.address().port}/api`
  server.unref()
})

async function call(path, { method = 'GET', body, cookie } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: { ...(body ? { 'content-type': 'application/json' } : {}), ...(cookie ? { cookie } : {}) },
    body: body ? JSON.stringify(body) : undefined
  })
  const text = await res.text()
  return { status: res.status, data: text ? JSON.parse(text) : null, cookie: res.headers.get('set-cookie')?.split(';')[0] }
}

test('menu is served with localized names', async () => {
  const { data } = await call('/dishes?category=supy')
  assert.ok(data.length >= 2)
  assert.ok(data[0].name.uk && data[0].name.en)
})

test('order totals are computed on the server in exact decimals', async () => {
  const { data: dishes } = await call('/dishes')
  const a = dishes.find((d) => d.price === '185.00')
  const b = dishes.find((d) => d.price === '95.00')
  const order = {
    first_name: 'Test', last_name: 'Guest', phone: '+380 44 000 00 00', email: 'guest@example.com',
    delivery_method: 'courier', payment_method: 'on_receipt', address: 'вул. Демонстраційна, 2, Київ',
    items: [{ dish_id: a.id, quantity: 3 }, { dish_id: b.id, quantity: 1, price: '0.01' }]
  }
  const { status, data } = await call('/orders', { method: 'POST', body: order })
  assert.equal(status, 201)
  assert.equal(data.subtotal, '650.00')
  assert.equal(data.total, '740.00')
})

test('courier orders below the minimum are rejected', async () => {
  const { data: dishes } = await call('/dishes')
  const { status, data } = await call('/orders', { method: 'POST', body: {
    first_name: 'A', last_name: 'B', phone: '+380440000000', email: 'a@b.example', delivery_method: 'courier',
    payment_method: 'on_receipt', address: 'вул. Демонстраційна, 2', items: [{ dish_id: dishes[0].id, quantity: 1 }] } })
  assert.equal(status, 400)
  assert.equal(data.error, 'below_min_order')
})

test('online payment is refused until an integration is configured', async () => {
  const { status } = await call('/orders', { method: 'POST', body: {
    first_name: 'A', last_name: 'B', phone: '+380440000000', email: 'a@b.example', delivery_method: 'pickup',
    payment_method: 'card_online', items: [{ dish_id: 1, quantity: 1 }] } })
  assert.equal(status, 400)
})

test('admin routes check the role on the server', async () => {
  assert.equal((await call('/admin/stats')).status, 401)
  const reg = await call('/auth/register', { method: 'POST', body: { email: 'c@example.com', password: 'longpassword', first_name: 'C' } })
  assert.equal(reg.status, 201)
  assert.equal((await call('/admin/stats', { cookie: reg.cookie })).status, 403)
  const admin = await call('/auth/login', { method: 'POST', body: { email: 'admin@polumysok.test', password: 'polumysok-admin-demo' } })
  const stats = await call('/admin/stats', { cookie: admin.cookie })
  assert.equal(stats.status, 200)
  assert.ok(stats.data.orders >= 1)
})

test('form posts are refused', async () => {
  const res = await fetch(base + '/orders', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: 'a=1' })
  assert.equal(res.status, 415)
})

test('reservations outside opening hours are rejected', async () => {
  const day = new Date(Date.now() + 3 * 86400e3).toISOString().slice(0, 10)
  const body = { name: 'R', phone: '+380440000000', email: 'r@example.com', guests: 2 }
  assert.equal((await call('/reservations', { method: 'POST', body: { ...body, reserved_at: `${day}T08:00` } })).status, 400)
  assert.equal((await call('/reservations', { method: 'POST', body: { ...body, reserved_at: `${day}T19:30` } })).status, 201)
})
