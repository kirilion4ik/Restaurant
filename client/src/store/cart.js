import { reactive, computed, watch } from 'vue'
import { api, toCents } from '../api.js'
import { auth } from './auth.js'

const KEY = 'polumysok_cart'
const MAX_QTY = 50

function restore() {
  try {
    const items = JSON.parse(localStorage.getItem(KEY) || '[]')
    return Array.isArray(items) ? items.filter((i) => Number.isInteger(i.id) && i.quantity > 0) : []
  } catch {
    return []
  }
}

export const cart = reactive({ items: restore(), open: false, lastAdded: null })

export const cartCount = computed(() => cart.items.reduce((n, i) => n + i.quantity, 0))
export const subtotalCents = computed(() => cart.items.reduce((s, i) => s + toCents(i.price) * i.quantity, 0))

const snapshot = (d) => ({
  id: d.id,
  slug: d.slug,
  name: d.name,
  price: d.price,
  image: d.images?.[0]?.url || null
})

export function addToCart(dish, quantity = 1) {
  const item = cart.items.find((i) => i.id === dish.id)
  if (item) item.quantity = Math.min(MAX_QTY, item.quantity + quantity)
  else cart.items.push({ ...snapshot(dish), quantity: Math.min(MAX_QTY, quantity) })
  cart.lastAdded = dish.id
}

export function setQuantity(id, quantity) {
  const item = cart.items.find((i) => i.id === id)
  if (!item) return
  if (quantity < 1) return removeFromCart(id)
  item.quantity = Math.min(MAX_QTY, quantity)
}

export function removeFromCart(id) {
  cart.items = cart.items.filter((i) => i.id !== id)
}

export function clearCart() {
  cart.items = []
}

// Re-read current prices and availability; returns the items that are no longer on the menu.
export async function refreshCart() {
  if (!cart.items.length) return []
  const dishes = await api('/dishes')
  const byId = new Map(dishes.filter((d) => d.is_available).map((d) => [d.id, d]))
  const removed = cart.items.filter((i) => !byId.has(i.id))
  cart.items = cart.items.filter((i) => byId.has(i.id)).map((i) => ({ ...snapshot(byId.get(i.id)), quantity: i.quantity }))
  return removed
}

// After sign-in, fold the saved server cart into the local one.
export async function mergeServerCart() {
  const saved = await api('/cart')
  if (!saved.length) return pushCart()
  const dishes = await api('/dishes')
  const byId = new Map(dishes.map((d) => [d.id, d]))
  for (const s of saved) {
    const dish = byId.get(s.dish_id)
    if (!dish || cart.items.some((i) => i.id === s.dish_id)) continue
    cart.items.push({ ...snapshot(dish), quantity: s.quantity })
  }
}

let timer
function pushCart() {
  clearTimeout(timer)
  timer = setTimeout(() => {
    api('/cart', { method: 'PUT', body: { items: cart.items.map((i) => ({ dish_id: i.id, quantity: i.quantity })) } }).catch(() => {})
  }, 600)
}

watch(
  () => cart.items,
  (items) => {
    localStorage.setItem(KEY, JSON.stringify(items))
    if (auth.user) pushCart()
  },
  { deep: true }
)
