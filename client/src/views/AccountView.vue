<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink, useRouter } from 'vue-router'
import { api, toCents } from '../api.js'
import { money, dateTime } from '../i18n.js'
import { auth, logout } from '../store/auth.js'
import PageHead from '../components/PageHead.vue'
import StateBlock from '../components/StateBlock.vue'
import AppIcon from '../components/AppIcon.vue'

const { locale, t } = useI18n()
const router = useRouter()
const orders = ref([])
const reservations = ref([])
const addresses = ref([])
const state = ref('loading')
const profile = reactive({ first_name: auth.user.first_name, last_name: auth.user.last_name, phone: auth.user.phone })
const profileMsg = ref('')
const address = reactive({ street: '', city: 'Rīga', postal_code: '' })
const addressError = ref('')

async function load() {
  state.value = 'loading'
  try {
    ;[orders.value, reservations.value, addresses.value] = await Promise.all([
      api('/account/orders'), api('/account/reservations'), api('/account/addresses')
    ])
    state.value = 'ready'
  } catch {
    state.value = 'error'
  }
}
onMounted(load)

async function saveProfile() {
  profileMsg.value = ''
  try {
    auth.user = await api('/account', { method: 'PATCH', body: profile })
    profileMsg.value = t('common.saved')
  } catch {
    profileMsg.value = t('fields.invalid')
  }
}

async function addAddress() {
  addressError.value = ''
  if (address.street.trim().length < 3) return (addressError.value = t('fields.required'))
  try {
    addresses.value.push(await api('/account/addresses', { method: 'POST', body: address }))
    address.street = ''
    address.postal_code = ''
  } catch {
    addressError.value = t('fields.invalid')
  }
}

async function removeAddress(id) {
  await api(`/account/addresses/${id}`, { method: 'DELETE' })
  addresses.value = addresses.value.filter((a) => a.id !== id)
}

async function signOut() {
  await logout()
  router.push({ name: 'home', params: { locale: locale.value } })
}
</script>

<template>
  <PageHead :title="t('account.title')" :lead="t('account.hello', { name: auth.user.first_name })">
    <div class="head-actions">
      <RouterLink v-if="auth.user.role === 'admin'" class="plate plate--gold plate--small" :to="{ name: 'admin', params: { locale } }">{{ t('account.admin') }}</RouterLink>
      <button class="plate plate--outline plate--small" type="button" @click="signOut"><AppIcon name="logout" :size="16" />{{ t('account.logout') }}</button>
    </div>
  </PageHead>

  <div class="page">
    <StateBlock v-if="state !== 'ready'" :state="state" @retry="load" />
    <div v-else class="grid">
      <section class="paper panel" aria-labelledby="orders-title">
        <div class="panel__head">
          <h2 id="orders-title">{{ t('account.orders') }}</h2>
          <RouterLink :to="{ name: 'orders', params: { locale } }">{{ t('account.allOrders') }}</RouterLink>
        </div>
        <p v-if="!orders.length" class="empty">{{ t('account.noOrders') }}</p>
        <ul v-else class="rows">
          <li v-for="o in orders.slice(0, 5)" :key="o.id">
            <span class="num strong">{{ t('orders.number', { id: String(o.id).padStart(6, '0') }) }}</span>
            <span>{{ dateTime(o.created_at, locale) }}</span>
            <span class="badge" :data-status="o.status">{{ t(`status.${o.status}`) }}</span>
            <span class="num strong">{{ money(toCents(o.total), locale) }}</span>
          </li>
        </ul>
      </section>

      <section class="paper panel" aria-labelledby="res-title">
        <div class="panel__head">
          <h2 id="res-title">{{ t('account.reservations') }}</h2>
          <RouterLink :to="{ name: 'reserve', params: { locale } }">{{ t('nav.reserve') }}</RouterLink>
        </div>
        <p v-if="!reservations.length" class="empty">{{ t('account.noReservations') }}</p>
        <ul v-else class="rows">
          <li v-for="r in reservations" :key="r.id">
            <span class="strong">{{ dateTime(r.reserved_at, locale) }}</span>
            <span>{{ t('account.guests', { n: r.guests }) }}</span>
            <span class="badge" :data-status="r.status">{{ t(`status.${r.status}`) }}</span>
          </li>
        </ul>
      </section>

      <section class="paper panel" aria-labelledby="profile-title">
        <h2 id="profile-title">{{ t('account.profile') }}</h2>
        <form class="form" @submit.prevent="saveProfile">
          <label class="field"><span class="field__label">{{ t('auth.firstName') }}</span><input v-model="profile.first_name" class="input" maxlength="80" required /></label>
          <label class="field"><span class="field__label">{{ t('auth.lastName') }}</span><input v-model="profile.last_name" class="input" maxlength="80" /></label>
          <label class="field"><span class="field__label">{{ t('auth.phone') }}</span><input v-model="profile.phone" class="input" type="tel" maxlength="32" /></label>
          <label class="field"><span class="field__label">{{ t('auth.email') }}</span><input :value="auth.user.email" class="input" disabled /></label>
          <div class="form__foot">
            <button class="plate plate--ultra plate--small" type="submit">{{ t('common.save') }}</button>
            <span role="status">{{ profileMsg }}</span>
          </div>
        </form>
      </section>

      <section class="paper panel" aria-labelledby="addr-title">
        <h2 id="addr-title">{{ t('account.addresses') }}</h2>
        <p v-if="!addresses.length" class="empty">{{ t('account.noAddresses') }}</p>
        <ul v-else class="rows">
          <li v-for="a in addresses" :key="a.id">
            <span>{{ [a.street, a.city, a.postal_code].filter(Boolean).join(', ') }}</span>
            <span v-if="a.is_default" class="badge">{{ t('account.default') }}</span>
            <button class="icon-btn" type="button" :aria-label="t('common.delete')" @click="removeAddress(a.id)"><AppIcon name="trash" :size="18" /></button>
          </li>
        </ul>
        <form class="form" @submit.prevent="addAddress">
          <label class="field"><span class="field__label">{{ t('account.street') }}</span><input v-model="address.street" class="input" maxlength="200" autocomplete="street-address" /></label>
          <div class="form__row">
            <label class="field"><span class="field__label">{{ t('account.city') }}</span><input v-model="address.city" class="input" maxlength="80" /></label>
            <label class="field"><span class="field__label">{{ t('account.postal') }}</span><input v-model="address.postal_code" class="input" maxlength="16" autocomplete="postal-code" /></label>
          </div>
          <p v-if="addressError" class="field__error" role="alert">{{ addressError }}</p>
          <button class="plate plate--outline plate--small" type="submit"><AppIcon name="plus" :size="16" />{{ t('account.addAddress') }}</button>
        </form>
      </section>
    </div>
  </div>
</template>

<style scoped>
.head-actions {
  display: flex;
  gap: var(--s3);
  margin-top: var(--s5);
}
.grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--s5);
  align-items: start;
}
.panel {
  padding: var(--s5) var(--s6) var(--s6);
  box-shadow: var(--shadow);
}
.panel h2 {
  font-size: 1.6rem;
  text-transform: uppercase;
  color: var(--ultra);
}
.panel__head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: var(--s3);
}
.panel__head a {
  font-weight: 600;
  color: var(--ultra);
}
.empty {
  margin-top: var(--s4);
}
.rows {
  list-style: none;
  margin: var(--s4) 0 0;
  padding: 0;
}
.rows li {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--s2) var(--s4);
  padding-block: var(--s3);
  border-bottom: 1px dashed rgb(22 40 92 / 0.45);
}
.rows li > :last-child {
  margin-left: auto;
}
.strong {
  font-weight: 600;
}
.badge {
  padding: 2px 10px;
  border: 1px solid var(--ultra);
  border-radius: 999px;
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--ultra);
}
.badge[data-status='cancelled'] {
  color: var(--carmine);
  border-color: var(--carmine);
}
.badge[data-status='completed'] {
  background: var(--ultra);
  color: var(--paper);
}
.form {
  display: grid;
  gap: var(--s3);
  margin-top: var(--s4);
}
.form > .plate {
  justify-self: start;
}
.form__row {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: var(--s3);
}
.form__foot {
  display: flex;
  align-items: center;
  gap: var(--s3);
  font-weight: 500;
  color: var(--ultra);
}
.icon-btn {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border: 0;
  border-radius: 8px;
  background: none;
  color: var(--ultra);
  cursor: pointer;
}
.icon-btn:hover {
  background: rgb(22 40 92 / 0.08);
}
.input:disabled {
  opacity: 0.7;
}
@media (max-width: 860px) {
  .grid {
    grid-template-columns: 1fr;
  }
}
</style>
