import { createRouter, createWebHistory } from 'vue-router'
import { i18n, LOCALES } from './i18n.js'
import { cover, uncover } from './motion/transition.js'
import { auth, loadMe } from './store/auth.js'

const routes = [
  { path: '', name: 'home', component: () => import('./views/HomeView.vue'), meta: { title: 'seo.home' } },
  { path: 'menu/:category?', name: 'menu', component: () => import('./views/MenuView.vue'), meta: { title: 'seo.menu' } },
  { path: 'dish/:slug', name: 'dish', component: () => import('./views/DishView.vue'), meta: { title: 'seo.menu' } },
  { path: 'search', name: 'search', component: () => import('./views/SearchView.vue'), meta: { title: 'seo.search' } },
  { path: 'cart', name: 'cart', component: () => import('./views/CartView.vue'), meta: { title: 'seo.cart' } },
  { path: 'checkout', name: 'checkout', component: () => import('./views/CheckoutView.vue'), meta: { title: 'seo.checkout' } },
  { path: 'order-confirmed', name: 'order-confirmed', component: () => import('./views/OrderConfirmedView.vue'), meta: { title: 'orderConfirmed.title', noindex: true } },
  { path: 'reserve', name: 'reserve', component: () => import('./views/ReserveView.vue'), meta: { title: 'seo.reserve' } },
  { path: 'about', name: 'about', component: () => import('./views/AboutView.vue'), meta: { title: 'seo.about' } },
  { path: 'contacts', name: 'contacts', component: () => import('./views/ContactsView.vue'), meta: { title: 'seo.contacts' } },
  { path: 'faq', name: 'faq', component: () => import('./views/FaqView.vue'), meta: { title: 'seo.faq' } },
  { path: 'delivery', name: 'delivery', component: () => import('./views/TextPageView.vue'), props: { page: 'delivery' }, meta: { title: 'seo.delivery' } },
  { path: 'returns', name: 'returns', component: () => import('./views/TextPageView.vue'), props: { page: 'returns' }, meta: { title: 'seo.returns' } },
  { path: 'privacy', name: 'privacy', component: () => import('./views/TextPageView.vue'), props: { page: 'privacy' }, meta: { title: 'seo.privacy' } },
  { path: 'terms', name: 'terms', component: () => import('./views/TextPageView.vue'), props: { page: 'terms' }, meta: { title: 'seo.terms' } },
  { path: 'login', name: 'login', component: () => import('./views/AuthView.vue'), props: { mode: 'login' }, meta: { title: 'seo.login' } },
  { path: 'register', name: 'register', component: () => import('./views/AuthView.vue'), props: { mode: 'register' }, meta: { title: 'seo.register' } },
  { path: 'account', name: 'account', component: () => import('./views/AccountView.vue'), meta: { title: 'seo.account', auth: true } },
  { path: 'account/orders', name: 'orders', component: () => import('./views/OrdersView.vue'), meta: { title: 'seo.orders', auth: true } },
  {
    path: 'admin',
    component: () => import('./views/admin/AdminLayout.vue'),
    meta: { admin: true, title: 'seo.admin', noindex: true },
    children: [
      { path: '', name: 'admin', component: () => import('./views/admin/DashboardView.vue') },
      { path: 'dishes', name: 'admin-dishes', component: () => import('./views/admin/DishesView.vue') },
      { path: 'dishes/:id', name: 'admin-dish', component: () => import('./views/admin/DishEditView.vue') },
      { path: 'categories', name: 'admin-categories', component: () => import('./views/admin/CategoriesView.vue') },
      { path: 'orders', name: 'admin-orders', component: () => import('./views/admin/OrdersView.vue') },
      { path: 'orders/:id', name: 'admin-order', component: () => import('./views/admin/OrderView.vue') },
      { path: 'reservations', name: 'admin-reservations', component: () => import('./views/admin/ReservationsView.vue') },
      { path: 'customers', name: 'admin-customers', component: () => import('./views/admin/CustomersView.vue') },
      { path: 'customers/:id', name: 'admin-customer', component: () => import('./views/admin/CustomerView.vue') },
      { path: 'content', name: 'admin-content', component: () => import('./views/admin/ContentView.vue') },
      { path: 'methods', name: 'admin-methods', component: () => import('./views/admin/MethodsView.vue') }
    ]
  },
  { path: ':pathMatch(.*)*', name: 'not-found', component: () => import('./views/NotFoundView.vue'), meta: { title: 'seo.notFound', noindex: true } }
]

function preferredLocale() {
  const saved = localStorage.getItem('polumysok_locale')
  if (LOCALES.includes(saved)) return saved
  const nav = navigator.language?.slice(0, 2)
  return LOCALES.includes(nav) ? nav : 'uk'
}

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: () => `/${preferredLocale()}` },
    { path: '/:locale(uk|en)', component: () => import('./views/ShellView.vue'), children: routes },
    { path: '/:pathMatch(.*)*', redirect: (to) => `/uk/${to.params.pathMatch.join('/')}` }
  ],
  scrollBehavior(to, from, saved) {
    if (saved) return saved
    if (to.hash) return { el: to.hash, top: 96 }
    if (to.path !== from.path) return { top: 0 }
  }
})

// Filters, menu sections and the language switch stay on the page, so they skip the glaze.
const newPage = (to, from) => from.matched.length && !to.matched.some((r) => r.meta.admin) && (to.name !== from.name || to.params.slug !== from.params.slug)

router.beforeEach(async (to, from) => {
  if (newPage(to, from)) await cover()
  const locale = to.params.locale
  if (locale && i18n.global.locale.value !== locale) {
    i18n.global.locale.value = locale
    localStorage.setItem('polumysok_locale', locale)
  }
  document.documentElement.lang = locale || 'uk'
  if (!auth.ready) await loadMe()
  const needsUser = to.matched.some((r) => r.meta.auth || r.meta.admin)
  if (needsUser && !auth.user) return { name: 'login', params: { locale }, query: { next: to.fullPath } }
  if (to.matched.some((r) => r.meta.admin) && auth.user.role !== 'admin') return { name: 'not-found', params: { locale, pathMatch: ['admin'] } }
})

router.onError(uncover)
router.afterEach((to) => {
  requestAnimationFrame(uncover)
  const t = i18n.global.t
  const key = [...to.matched].reverse().find((r) => r.meta.title)?.meta.title
  setSeo({ title: key ? t(key) : '', description: t('seo.description'), noindex: to.matched.some((r) => r.meta.noindex) })
})

function setMeta(selector, create, attrs) {
  let el = document.head.querySelector(selector)
  if (!el) {
    el = document.createElement(create)
    document.head.appendChild(el)
  }
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v)
}

// Title, description, robots, canonical and hreflang alternates for the current language.
export function setSeo({ title, description, noindex = false }) {
  const t = i18n.global.t
  document.title = title ? `${title} · ${t('brand.name')}` : `${t('brand.name')} · ${t('brand.tagline')}`
  if (description) setMeta('meta[name="description"]', 'meta', { name: 'description', content: description })
  setMeta('meta[name="robots"]', 'meta', { name: 'robots', content: noindex ? 'noindex' : 'index,follow' })
  const path = router.currentRoute.value.fullPath.replace(/^\/(uk|en)/, '')
  setMeta('link[rel="canonical"]', 'link', { rel: 'canonical', href: `${location.origin}${router.currentRoute.value.path}` })
  for (const l of LOCALES) {
    setMeta(`link[hreflang="${l}"]`, 'link', { rel: 'alternate', hreflang: l, href: `${location.origin}/${l}${path}` })
  }
  setMeta('link[hreflang="x-default"]', 'link', { rel: 'alternate', hreflang: 'x-default', href: `${location.origin}/uk${path}` })
}
