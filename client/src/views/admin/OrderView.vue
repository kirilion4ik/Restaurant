<script setup>
import { ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink, useRoute } from 'vue-router'
import { api, toCents } from '../../api.js'
import { money, dateTime, tr } from '../../i18n.js'
import StateBlock from '../../components/StateBlock.vue'
import { useAdmin } from './useAdmin.js'

const STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'completed', 'cancelled']
const { locale, t } = useI18n()
const route = useRoute()
const { error, notice, fail, ok } = useAdmin()
const order = ref(null)
const state = ref('loading')

async function load() {
  state.value = 'loading'
  try {
    order.value = await api(`/admin/orders/${route.params.id}`)
    state.value = 'ready'
  } catch {
    state.value = 'error'
  }
}
onMounted(load)

async function setStatus(status) {
  try {
    await api(`/admin/orders/${order.value.id}`, { method: 'PATCH', body: { status } })
    order.value.status = status
    ok(t('admin.orders.statusSaved'))
  } catch (e) {
    fail(e)
  }
}
</script>

<template>
  <div class="a-head">
    <h1>#{{ route.params.id }}</h1>
    <RouterLink class="plate plate--outline plate--small" :to="{ name: 'admin-orders', params: { locale } }">{{ t('common.back') }}</RouterLink>
  </div>
  <StateBlock v-if="state !== 'ready'" :state="state" @retry="load" />
  <div v-else class="layout">
    <section class="a-panel">
      <h2>{{ t('admin.orders.items') }}</h2>
      <div class="a-table-wrap">
        <table class="a-table">
          <thead>
            <tr><th>{{ t('admin.dishes.name') }}</th><th class="right">{{ t('admin.orders.unit') }}</th><th class="right">{{ t('admin.orders.qty') }}</th><th class="right">{{ t('admin.orders.sum') }}</th></tr>
          </thead>
          <tbody>
            <tr v-for="i in order.items" :key="i.id">
              <td>{{ i.name }}</td>
              <td class="right">{{ money(toCents(i.unit_price), locale) }}</td>
              <td class="right">{{ i.quantity }}</td>
              <td class="right">{{ money(toCents(i.line_total), locale) }}</td>
            </tr>
          </tbody>
          <tfoot>
            <tr><td colspan="3">{{ t('admin.orders.subtotal') }}</td><td class="right">{{ money(toCents(order.subtotal), locale) }}</td></tr>
            <tr><td colspan="3">{{ t('admin.orders.deliveryPrice') }}</td><td class="right">{{ money(toCents(order.delivery_price), locale) }}</td></tr>
            <tr class="total"><td colspan="3">{{ t('admin.orders.total') }}</td><td class="right">{{ money(toCents(order.total), locale) }}</td></tr>
          </tfoot>
        </table>
      </div>
    </section>

    <div class="side">
      <section class="a-panel">
        <h2>{{ t('admin.orders.changeStatus') }}</h2>
        <label class="field">
          <span class="visually-hidden">{{ t('admin.orders.status') }}</span>
          <select class="input" :value="order.status" @change="setStatus($event.target.value)">
            <option v-for="s in STATUSES" :key="s" :value="s">{{ t(`status.${s}`) }}</option>
          </select>
        </label>
        <p class="a-msg" role="status">{{ notice }}</p>
        <p v-if="error" class="a-err" role="alert">{{ error }}</p>
      </section>
      <section class="a-panel">
        <h2>{{ t('admin.orders.customer') }}</h2>
        <dl class="facts">
          <dt>{{ t('admin.customers.name') }}</dt><dd>{{ order.first_name }} {{ order.last_name }}</dd>
          <dt>{{ t('admin.customers.phone') }}</dt><dd><a :href="`tel:${order.phone.replace(/\s/g, '')}`">{{ order.phone }}</a></dd>
          <dt>{{ t('admin.customers.email') }}</dt><dd><a :href="`mailto:${order.email}`">{{ order.email }}</a></dd>
          <dt>{{ t('admin.orders.date') }}</dt><dd>{{ dateTime(order.created_at, locale) }}</dd>
          <dt>{{ t('admin.orders.delivery') }}</dt><dd>{{ tr(order.delivery_name, locale) }}</dd>
          <template v-if="order.address"><dt>{{ t('admin.orders.address') }}</dt><dd>{{ order.address }}</dd></template>
          <dt>{{ t('admin.orders.payment') }}</dt><dd>{{ tr(order.payment_name, locale) }}</dd>
          <template v-if="order.comment"><dt>{{ t('admin.orders.comment') }}</dt><dd class="pre">{{ order.comment }}</dd></template>
          <dt></dt>
          <dd>
            <RouterLink v-if="order.user_id" :to="{ name: 'admin-customer', params: { locale, id: order.user_id } }">{{ t('admin.orders.registered') }}</RouterLink>
            <span v-else>{{ t('admin.orders.guest') }}</span>
          </dd>
        </dl>
      </section>
    </div>
  </div>
</template>

<style scoped>
.layout {
  display: grid;
  grid-template-columns: 1.5fr 1fr;
  gap: var(--s5);
  align-items: start;
}
.side {
  display: grid;
  gap: var(--s5);
}
tfoot td {
  font-weight: 600;
}
.total td {
  border-top: 2px solid var(--ultra);
  font-size: 1.05rem;
}
.facts {
  display: grid;
  grid-template-columns: 8rem 1fr;
  gap: var(--s2) var(--s3);
  margin: 0;
}
.facts dt {
  font-weight: 600;
  color: var(--ultra);
}
.facts dd {
  margin: 0;
}
.facts a {
  color: var(--ultra);
}
.pre {
  white-space: pre-line;
}
@media (max-width: 1000px) {
  .layout {
    grid-template-columns: 1fr;
  }
}
</style>
