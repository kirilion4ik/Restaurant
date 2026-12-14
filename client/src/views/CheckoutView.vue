
<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink, useRouter } from 'vue-router'
import { api, toCents } from '../api.js'
import { money, tr } from '../i18n.js'
import { auth } from '../store/auth.js'
import { cart, subtotalCents, refreshCart, clearCart } from '../store/cart.js'
import PageHead from '../components/PageHead.vue'
import StateBlock from '../components/StateBlock.vue'
import AppIcon from '../components/AppIcon.vue'

const { locale, t, te } = useI18n()
const router = useRouter()
const options = ref(null)
const state = ref('loading')
const addresses = ref([])
const removed = ref([])
const sending = ref(false)
const formError = ref('')
const errors = reactive({})

const form = reactive({
  first_name: auth.user?.first_name || '',
  last_name: auth.user?.last_name || '',
  phone: auth.user?.phone || '',
  email: auth.user?.email || '',
  delivery_method: '',
  payment_method: '',
  address: '',
  comment: ''
})

async function load() {
  state.value = 'loading'
  try {
    const [opts, gone] = await Promise.all([api('/checkout-options'), refreshCart()])
    options.value = opts
    removed.value = gone
    form.delivery_method ||= opts.delivery[0]?.code || ''
    form.payment_method ||= opts.payment[0]?.code || ''
    if (auth.user) {
      addresses.value = await api('/account/addresses')
      const def = addresses.value.find((a) => a.is_default)
      if (def && !form.address) form.address = [def.street, def.city, def.postal_code].filter(Boolean).join(', ')
    }
    state.value = 'ready'
  } catch {
    state.value = 'error'
  }
}
onMounted(load)

const delivery = computed(() => options.value?.delivery.find((d) => d.code === form.delivery_method))
const deliveryCents = computed(() => (delivery.value ? toCents(delivery.value.price) : 0))
const totalCents = computed(() => subtotalCents.value + deliveryCents.value)
const belowMin = computed(() => delivery.value && subtotalCents.value < toCents(delivery.value.min_order))

function validate() {
  for (const k of Object.keys(errors)) delete errors[k]
  if (!form.first_name.trim()) errors.first_name = 'required'
  if (!form.last_name.trim()) errors.last_name = 'required'
  if (!/^[+\d][\d\s()-]{4,31}$/.test(form.phone.trim())) errors.phone = form.phone.trim() ? 'phone' : 'required'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errors.email = form.email.trim() ? 'email' : 'required'
  if (delivery.value?.requires_address && form.address.trim().length < 5) errors.address = 'required'
  return !Object.keys(errors).length
}

async function place() {
  formError.value = ''
  if (!validate()) {
    formError.value = 'invalid_field'
    document.querySelector('[aria-invalid="true"]')?.focus()
    return
  }
  sending.value = true
  try {
    const order = await api('/orders', {
      method: 'POST',
      body: {
        ...form,
        address: delivery.value?.requires_address ? form.address : undefined,
        locale: locale.value,
        items: cart.items.map((i) => ({ dish_id: i.id, quantity: i.quantity }))
      }
    })
    clearCart()
    router.push({ name: 'order-confirmed', params: { locale: locale.value }, query: { id: order.id, total: order.total } })
  } catch (e) {
    const code = e.data?.error || 'server_error'
    if (code === 'invalid_field' && e.data.field) errors[e.data.field] = 'invalid'
    if (code === 'dish_unavailable') removed.value = await refreshCart().catch(() => [])
    formError.value = te(`checkout.errors.${code}`) ? code : "server_error"
  } finally {
    sending.value = false
  }
}

const fieldError = (name) => errors[name] && t(`fields.${errors[name]}`)
</script>

<template>
  <PageHead :title="t('checkout.title')" />
  <div class="page">
    <StateBlock v-if="state !== 'ready'" :state="state" @retry="load" />

    <div v-else-if="!cart.items.length" class="empty">
      <p>{{ t('checkout.emptyCart') }}</p>
      <RouterLink class="plate" :to="{ name: 'menu', params: { locale } }">{{ t('nav.menu') }}</RouterLink>
    </div>

    <form v-else class="layout" novalidate @submit.prevent="place">
      <div class="stations">
        <p v-if="removed.length" class="notice notice--gold" role="status">
          {{ t('cart.removedNotice', { names: removed.map((i) => tr(i.name, locale)).join(', ') }) }}
        </p>
        <p v-if="!auth.user" class="hint">
          <RouterLink :to="{ name: 'login', params: { locale }, query: { next: `/${locale}/checkout` } }">{{ t('nav.login') }}</RouterLink>
          · {{ t('checkout.loginHint') }}
        </p>

        <fieldset class="station paper">
          <legend><span class="station__no" aria-hidden="true">1</span>{{ t('checkout.steps.contact') }}</legend>
          <div class="grid2">
            <label class="field">
              <span class="field__label">{{ t('checkout.firstName') }}</span>
              <input v-model="form.first_name" class="input" autocomplete="given-name" maxlength="80" required :aria-invalid="!!errors.first_name" aria-describedby="err-first" />
              <span v-if="errors.first_name" id="err-first" class="field__error">{{ fieldError('first_name') }}</span>
            </label>
            <label class="field">
              <span class="field__label">{{ t('checkout.lastName') }}</span>
              <input v-model="form.last_name" class="input" autocomplete="family-name" maxlength="80" required :aria-invalid="!!errors.last_name" aria-describedby="err-last" />
              <span v-if="errors.last_name" id="err-last" class="field__error">{{ fieldError('last_name') }}</span>
            </label>
            <label class="field">
              <span class="field__label">{{ t('checkout.phone') }}</span>
              <input v-model="form.phone" class="input" type="tel" autocomplete="tel" maxlength="32" required :aria-invalid="!!errors.phone" aria-describedby="err-phone" />
              <span v-if="errors.phone" id="err-phone" class="field__error">{{ fieldError('phone') }}</span>
            </label>
            <label class="field">
              <span class="field__label">{{ t('checkout.email') }}</span>
              <input v-model="form.email" class="input" type="email" autocomplete="email" maxlength="200" required :aria-invalid="!!errors.email" aria-describedby="err-email" />
              <span v-if="errors.email" id="err-email" class="field__error">{{ fieldError('email') }}</span>
            </label>
          </div>
        </fieldset>

        <fieldset class="station paper">
          <legend><span class="station__no" aria-hidden="true">2</span>{{ t('checkout.steps.delivery') }}</legend>
          <div class="choices">
            <label v-for="d in options.delivery" :key="d.code" class="choice" :class="{ on: form.delivery_method === d.code }">
              <input v-model="form.delivery_method" type="radio" name="delivery" :value="d.code" />
              <span class="choice__name">{{ tr(d.name, locale) }}</span>
              <span class="choice__price num">{{ toCents(d.price) ? money(toCents(d.price), locale) : t('checkout.free') }}</span>
              <span v-if="toCents(d.min_order)" class="choice__note">{{ t('checkout.minOrder', { sum: money(toCents(d.min_order), locale) }) }}</span>
            </label>
          </div>
          <label v-if="delivery?.requires_address" class="field">
            <span class="field__label">{{ t('checkout.address') }}</span>
            <input
              v-model="form.address"
              class="input"
              autocomplete="street-address"
              maxlength="300"
              :placeholder="t('checkout.addressHint')"
              :aria-invalid="!!errors.address"
              aria-describedby="err-address"
              list="saved-addresses"
            />
            <datalist id="saved-addresses">
              <option v-for="a in addresses" :key="a.id" :value="[a.street, a.city, a.postal_code].filter(Boolean).join(', ')" />
            </datalist>
            <span v-if="errors.address" id="err-address" class="field__error">{{ fieldError('address') }}</span>
          </label>
        </fieldset>

        <fieldset class="station paper">
          <legend><span class="station__no" aria-hidden="true">3</span>{{ t('checkout.steps.payment') }}</legend>
          <div class="choices">
            <label v-for="p in options.payment" :key="p.code" class="choice" :class="{ on: form.payment_method === p.code }">
              <input v-model="form.payment_method" type="radio" name="payment" :value="p.code" />
              <span class="choice__name">{{ tr(p.name, locale) }}</span>
            </label>
          </div>
          <p class="note">{{ t('checkout.paymentNote') }}</p>
        </fieldset>

        <fieldset class="station paper">
          <legend><span class="station__no" aria-hidden="true">4</span>{{ t('checkout.steps.confirm') }}</legend>
          <label class="field">
            <span class="field__label">{{ t('checkout.comment') }} <small>({{ t('common.optional') }})</small></span>
            <textarea v-model="form.comment" class="input" maxlength="1000" :placeholder="t('checkout.commentPlaceholder')" />
          </label>
        </fieldset>
      </div>

      <aside class="paper summary" aria-labelledby="summary-title">
        <div class="stripes" aria-hidden="true" />
        <div class="summary__body">
          <h2 id="summary-title">{{ t('checkout.summary') }}</h2>
          <ul>
            <li v-for="i in cart.items" :key="i.id">
              <span>{{ tr(i.name, locale) }} <span class="num">× {{ i.quantity }}</span></span>
              <span class="num">{{ money(toCents(i.price) * i.quantity, locale) }}</span>
            </li>
          </ul>
          <p class="row"><span>{{ t('checkout.subtotal') }}</span><span class="num">{{ money(subtotalCents, locale) }}</span></p>
          <p class="row"><span>{{ t('checkout.deliveryPrice') }}</span><span class="num">{{ deliveryCents ? money(deliveryCents, locale) : t('checkout.free') }}</span></p>
          <p class="row total"><span>{{ t('checkout.total') }}</span><strong class="num">{{ money(totalCents, locale) }}</strong></p>

          <p v-if="belowMin" class="field__error" role="alert">{{ t('checkout.minOrder', { sum: money(toCents(delivery.min_order), locale) }) }}</p>
          <p v-if="formError" class="notice notice--error" role="alert">{{ t(`checkout.errors.${formError}`) }}</p>

          <button class="plate" type="submit" :disabled="sending || belowMin">
            <AppIcon name="check" :size="18" />{{ sending ? t('checkout.placing') : t('checkout.place') }}
          </button>
          <i18n-t keypath="checkout.agree" tag="p" class="agree">
            <template #terms><RouterLink :to="{ name: 'terms', params: { locale } }">{{ t('checkout.termsLink') }}</RouterLink></template>
            <template #privacy><RouterLink :to="{ name: 'privacy', params: { locale } }">{{ t('checkout.privacyLink') }}</RouterLink></template>
          </i18n-t>
        </div>
      </aside>
    </form>
  </div>
</template>

<style scoped>
.empty {
  display: grid;
  justify-items: center;
  gap: var(--s5);
  padding-block: var(--s7);
}
.layout {
  display: grid;
  grid-template-columns: 1fr 380px;
  gap: var(--s6);
  align-items: start;
}
.stations {
  display: grid;
  gap: var(--s5);
}
.hint a {
  color: var(--gold);
  font-weight: 600;
}
.notice--gold {
  color: var(--gold);
}
.station {
  margin: 0;
  border: 0;
  padding: var(--s6) var(--s5) var(--s5);
  display: grid;
  gap: var(--s4);
  position: relative;
}
.station legend {
  float: left;
  display: flex;
  align-items: center;
  gap: var(--s3);
  font-family: var(--display);
  font-size: 1.6rem;
  text-transform: uppercase;
  color: var(--ultra);
  margin-bottom: var(--s2);
}
.station legend + * {
  clear: both;
}
.station__no {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border: 1.5px solid var(--ultra);
  outline: 1px solid var(--ultra);
  outline-offset: 2px;
  font-size: 1.3rem;
}
.grid2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--s4);
}
.choices {
  display: grid;
  gap: var(--s3);
}
.choice {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: var(--s1) var(--s3);
  padding: var(--s4);
  border: 1px solid rgb(22 40 92 / 0.45);
  border-radius: 8px;
  cursor: pointer;
  transition: border-color 0.2s, background-color 0.2s;
}
.choice:hover {
  border-color: var(--ultra);
}
.choice.on {
  border-color: var(--ultra);
  background: rgb(22 40 92 / 0.06);
  box-shadow: inset 0 0 0 1px var(--ultra);
}
.choice input {
  width: 20px;
  height: 20px;
  accent-color: var(--carmine);
}
.choice__name {
  font-weight: 600;
}
.choice__price {
  font-weight: 600;
  color: var(--ultra);
}
.choice__note {
  grid-column: 2 / -1;
  font-size: 0.85rem;
  color: var(--ultra);
}
.note {
  font-size: 0.9rem;
  color: var(--ultra);
}
.summary {
  position: sticky;
  top: 88px;
  box-shadow: var(--shadow-lift);
}
.summary__body {
  display: grid;
  gap: var(--s3);
  padding: var(--s5);
}
.summary h2 {
  font-size: 1.6rem;
  text-transform: uppercase;
  color: var(--ultra);
}
.summary ul {
  list-style: none;
  margin: 0;
  padding: 0 0 var(--s3);
  display: grid;
  gap: var(--s2);
  border-bottom: 1px dashed rgb(22 40 92 / 0.45);
}
.summary li,
.row {
  display: flex;
  justify-content: space-between;
  gap: var(--s3);
}
.total {
  align-items: baseline;
  padding-top: var(--s3);
  border-top: 2px solid var(--ultra);
  font-weight: 600;
}
.total strong {
  font-family: var(--display);
  font-weight: 400;
  font-size: 2rem;
  color: var(--ultra);
}
.agree {
  font-size: 0.82rem;
}
@media (max-width: 960px) {
  .layout {
    grid-template-columns: 1fr;
  }
  .summary {
    position: static;
  }
}
@media (max-width: 560px) {
  .grid2 {
    grid-template-columns: 1fr;
  }
}
</style>
