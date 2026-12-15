// Cloudflare demo: serves the saved public menu. Orders, bookings and accounts need the real server.
import snapshot from './snapshot.json'

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } })

function dishes(q) {
  const text = (q.get('q') || '').trim().toLowerCase()
  const order = { price_asc: (a, b) => a.price - b.price, price_desc: (a, b) => b.price - a.price }[q.get('sort')]
  const list = snapshot.dishes.filter(
    (d) =>
      (!q.get('category') || d.category_slug === q.get('category')) &&
      (!text || [d.name?.uk, d.name?.en, d.description?.uk, d.description?.en, d.sku].some((v) => String(v ?? '').toLowerCase().includes(text))) &&
      (q.get('featured') !== '1' || (d.is_featured && d.is_available)) &&
      (q.get('vegetarian') !== '1' || d.is_vegetarian)
  )
  return order ? list.sort(order) : list
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request)
    const path = url.pathname.slice(4)
    if (request.method === 'GET') {
      if (path === '/settings') return json(snapshot.settings)
      if (path === '/categories') return json(snapshot.categories)
      if (path === '/checkout-options') return json(snapshot.checkout)
      if (path === '/dishes') return json(dishes(url.searchParams))
      const one = path.match(/^\/dishes\/([^/]+)$/)
      if (one) return snapshot.details[decodeURIComponent(one[1])] ? json(snapshot.details[decodeURIComponent(one[1])]) : json({ error: 'not_found' }, 404)
      if (path === '/auth/me') return json({ error: 'unauthorized' }, 401)
    }
    return json({ error: 'server_error' }, 503)
  }
}
