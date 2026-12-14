import { createRouter, createWebHistory } from 'vue-router'
import { i18n, LOCALES } from './i18n.js'
import { auth, loadMe } from './store/auth.js'

const view = (name) => () => import(`./views/${name}.vue`)
const admin = (name) => () => import(`./views/admin/${name}.vue`)

const routes = [
  { path: '', name: 'home', component: view('HomeView'), meta: { title: 'seo.home' } },
  { path: 'menu/:category?', name: 'menu', component: view('MenuView'), meta: { title: 'seo.menu' } },
  { path: 'dish/:slug', name: 'dish', component: view('DishView'), meta: { title: 'seo.menu' } },
  { path: 'search', name: 'search', component: view('SearchView'), meta: { title: 'seo.search' } },
  { path: 'cart', name: 'cart', component: view('CartView'), meta: { title: 'seo.cart' } },
  { path: 'checkout', name: 'checkout', component: view('CheckoutView'), meta: { title: 'seo.checkout' } },
  { path: 'order-confirmed', name: 'order-confirmed', component: view('OrderConfirmedView'), meta: { title: 'seo.checkout' } },
  { path: 'reserve', name: 'reserve', component: view('ReserveView'), meta: { title: 'seo.reserve' } },
  { path: 'about', name: 'about', component: view('AboutView'), meta: { title: 'seo.about' } },
  { path: 'contacts', name: 'contacts', component: view('ContactsView'), meta: { title: 'seo.contacts' } },
  { path: 'faq', name: 'faq', component: view('FaqView'), meta: { title: 'seo.faq' } },
  { path: 'delivery', name: 'delivery', component: view('TextPageView'), props: { page: 'delivery' }, meta: { title: 'seo.delivery' } },
  { path: 'returns', name: 'returns', component: view('TextPageView'), props: { page: 'returns' }, meta: { title: 'seo.returns' } },
  { path: 'privacy', name: 'privacy', component: view('TextPageView'), props: { page: 'privacy' }, meta: { title: 'seo.privacy' } },
  { path: 'terms', name: 'terms', component: view('TextPageView'), props: { page: 'terms' }, meta: { title: 'seo.terms' } },
  { path: 'login', name: 'login', component: view('AuthView'), props: { mode: 'login' }, meta: { title: 'seo.login' } },
  { path: 'register', name: 'register', component: view('AuthView'), props: { mode: 'register' }, meta: { title: 'seo.register' } },
  { path: 'account', name: 'account', component: view('AccountView'), meta: { title: 'seo.account', auth: true } },
  { path: 'account/orders', name: 'orders', component: view('OrdersView'), meta: { title: 'seo.orders', auth: true } },
  {
    path: 'admin',
    component: admin('AdminLayout'),
    meta: { admin: true, title: 'seo.admin', noindex: true },
    children: [
      { path: '', name: 'admin', component: admin('DashboardView') },
      { path: 'dishes', name: 'admin-dishes', component: admin('DishesView') },
      { path: 'dishes/:id', name: 'admin-dish', component: admin('DishEditView') },
      { path: 'categories', name: 'admin-categories', component: admin('CategoriesView') },
      { path: 'orders', name: 'admin-orders', component: admin('OrdersView') },
      { path: 'orders/:id', name: 'admin-order', component: admin('OrderView') },
      { path: 'reservations', name: 'admin-reservations', component: admin('ReservationsView') },
      { path: 'customers', name: 'admin-customers', component: admin('CustomersView') },
      { path: 'customers/:id', name: 'admin-customer', component: admin('CustomerView') },
      { path: 'content', name: 'admin-content', component: admin('ContentView') },
      { path: 'methods', name: 'admin-methods', component: admin('MethodsView') }
    ]
  },
  { path: ':pathMatch(.*)*', name: 'not-found', component: view('NotFoundView'), meta: { title: 'seo.notFound', noindex: true } }
]

function preferredLocale() {
  const saved = localStorage.getItem('liepa_locale')
  if (LOCALES.includes(saved)) return saved
  const nav = navigator.language?.slice(0, 2)
  return LOCALES.includes(nav) ? nav : 'lv'
}

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: () => `/${preferredLocale()}` },
    { path: '/:locale(lv|ru|en)', component: () => import('./views/ShellView.vue'), children: routes },
    { path: '/:pathMatch(.*)*', redirect: (to) => `/lv/${to.params.pathMatch.join('/')}` }
  ],
  scrollBehavior(to, from, saved) {
    if (saved) return saved
    if (to.hash) return { el: to.hash, top: 96 }
    if (to.path !== from.path) return { top: 0 }
  }
})

router.beforeEach(async (to) => {
  const locale = to.params.locale
  if (locale && i18n.global.locale.value !== locale) {
    i18n.global.locale.value = locale
    localStorage.setItem('liepa_locale', locale)
  }
  document.documentElement.lang = locale || 'lv'
  if (!auth.ready) await loadMe()
  const needsUser = to.matched.some((r) => r.meta.auth || r.meta.admin)
  if (needsUser && !auth.user) return { name: 'login', params: { locale }, query: { next: to.fullPath } }
  if (to.matched.some((r) => r.meta.admin) && auth.user.role !== 'admin') return { name: 'not-found', params: { locale, pathMatch: ['admin'] } }
})

router.afterEach((to) => {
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
  const path = router.currentRoute.value.fullPath.replace(/^\/(lv|ru|en)/, '')
  setMeta('link[rel="canonical"]', 'link', { rel: 'canonical', href: `${location.origin}${router.currentRoute.value.path}` })
  for (const l of LOCALES) {
    setMeta(`link[hreflang="${l}"]`, 'link', { rel: 'alternate', hreflang: l, href: `${location.origin}/${l}${path}` })
  }
  setMeta('link[hreflang="x-default"]', 'link', { rel: 'alternate', hreflang: 'x-default', href: `${location.origin}/lv${path}` })
}
