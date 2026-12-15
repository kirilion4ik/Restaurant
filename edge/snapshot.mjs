// Saves the public API answers of a running local server for the static demo on Cloudflare.
// Run `npm run dev:api` (or npm start) first, then `npm run snapshot`.
import fs from 'node:fs'

const base = process.env.API || 'http://localhost:3000/api'
const get = (p) => fetch(base + p).then((r) => (r.ok ? r.json() : Promise.reject(new Error(`${p} ${r.status}`))))

const dishes = await get('/dishes')
const details = {}
for (const d of dishes) details[d.slug] = await get(`/dishes/${d.slug}`)
const snapshot = {
  settings: await get('/settings'),
  categories: await get('/categories'),
  checkout: await get('/checkout-options'),
  dishes,
  details
}
fs.writeFileSync(new URL('./snapshot.json', import.meta.url), JSON.stringify(snapshot))
console.log(`saved ${dishes.length} dishes`)
