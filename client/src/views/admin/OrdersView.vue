<script setup>
import { ref, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { api, toCents } from '../../api.js'
import { money, dateTime } from '../../i18n.js'
import StateBlock from '../../components/StateBlock.vue'

const STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'completed', 'cancelled']
const { locale, t } = useI18n()
const route = useRoute()
const router = useRouter()
const data = ref(null)
const state = ref('loading')
const page = computed(() => Number(route.query.page) || 1)
const pages = computed(() => Math.max(1, Math.ceil((data.value?.total || 0) / 25)))

async function load() {
  state.value = 'loading'
  const q = new URLSearchParams({ page: page.value })
  if (route.query.status) q.set('status', route.query.status)
  try {
    data.value = await api(`/admin/orders?${q}`)
    state.value = data.value.items.length ? 'ready' : 'empty'
  } catch {
    state.value = 'error'
  }
}
watch(() => [route.query.status, route.query.page], load, { immediate: true })
const go = (query) => router.replace({ query: { ...route.query, ...query } })
</script>

<template>
  <div class="a-head"><h1>{{ t('admin.orders.title') }}</h1></div>
  <div class="a-tabs" role="group" :aria-label="t('admin.orders.status')">
    <button type="button" :aria-pressed="!route.query.status" @click="go({ status: undefined, page: undefined })">{{ t('admin.orders.all') }}</button>
    <button v-for="s in STATUSES" :key="s" type="button" :aria-pressed="route.query.status === s" @click="go({ status: s, page: undefined })">{{ t(`status.${s}`) }}</button>
  </div>
  <StateBlock v-if="state === 'loading' || state === 'error'" :state="state" @retry="load" />
  <p v-else-if="state === 'empty'">{{ t('admin.orders.none') }}</p>
  <template v-else>
    <div class="a-table-wrap">
      <table class="a-table">
        <thead>
          <tr>
            <th>#</th>
            <th>{{ t('admin.orders.date') }}</th>
            <th>{{ t('admin.orders.customer') }}</th>
            <th>{{ t('admin.orders.delivery') }}</th>
            <th>{{ t('admin.orders.status') }}</th>
            <th class="right">{{ t('admin.orders.total') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="o in data.items" :key="o.id">
            <td><RouterLink :to="{ name: 'admin-order', params: { locale, id: o.id } }">{{ o.id }}</RouterLink></td>
            <td>{{ dateTime(o.created_at, locale) }}</td>
            <td>{{ o.first_name }} {{ o.last_name }}<br /><small>{{ o.phone }}</small></td>
            <td>{{ t(`orders.${o.delivery_method}`) }}</td>
            <td><span class="a-badge" :data-status="o.status">{{ t(`status.${o.status}`) }}</span></td>
            <td class="right">{{ money(toCents(o.total), locale) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <nav v-if="pages > 1" class="pager" :aria-label="t('admin.orders.pageOf', { page, pages })">
      <button class="plate plate--outline plate--small" type="button" :disabled="page <= 1" @click="go({ page: page - 1 })">{{ t('admin.orders.prev') }}</button>
      <span>{{ t('admin.orders.pageOf', { page, pages }) }}</span>
      <button class="plate plate--outline plate--small" type="button" :disabled="page >= pages" @click="go({ page: page + 1 })">{{ t('admin.orders.next') }}</button>
    </nav>
  </template>
</template>

<style scoped>
.pager {
  display: flex;
  align-items: center;
  gap: var(--s4);
  margin-top: var(--s4);
}
</style>
