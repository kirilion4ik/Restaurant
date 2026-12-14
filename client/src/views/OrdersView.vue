<script setup>
import { ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink } from 'vue-router'
import { api, toCents } from '../api.js'
import { money, dateTime } from '../i18n.js'
import PageHead from '../components/PageHead.vue'
import StateBlock from '../components/StateBlock.vue'

const { locale, t } = useI18n()
const orders = ref([])
const state = ref('loading')

async function load() {
  state.value = 'loading'
  try {
    orders.value = await api('/account/orders')
    state.value = orders.value.length ? 'ready' : 'empty'
  } catch {
    state.value = 'error'
  }
}
onMounted(load)
</script>

<template>
  <PageHead :title="t('orders.title')" />
  <div class="page">
    <StateBlock v-if="state === 'loading' || state === 'error'" :state="state" @retry="load" />
    <StateBlock v-else-if="state === 'empty'" state="empty" :message="t('orders.empty')">
      <RouterLink class="plate" :to="{ name: 'menu', params: { locale } }">{{ t('nav.menu') }}</RouterLink>
    </StateBlock>
    <div v-else class="list">
      <article v-for="o in orders" :key="o.id" class="paper order">
        <header>
          <h2 class="num">{{ t('orders.number', { id: String(o.id).padStart(6, '0') }) }}</h2>
          <span>{{ dateTime(o.created_at, locale) }}</span>
          <span>{{ t(`orders.${o.delivery_method}`) }}</span>
          <span class="badge" :data-status="o.status">{{ t(`status.${o.status}`) }}</span>
        </header>
        <ul>
          <li v-for="(i, n) in o.items" :key="n">
            <span>{{ i.name }} <span class="num">× {{ i.quantity }}</span></span>
            <span class="num">{{ money(toCents(i.line_total), locale) }}</span>
          </li>
        </ul>
        <p class="total"><span>{{ t('orders.total') }}</span><strong class="num">{{ money(toCents(o.total), locale) }}</strong></p>
      </article>
    </div>
  </div>
</template>

<style scoped>
.list {
  display: grid;
  gap: var(--s5);
  max-width: 860px;
}
.order {
  padding: var(--s5) var(--s6);
  box-shadow: var(--shadow);
}
header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--s2) var(--s5);
  padding-bottom: var(--s3);
  border-bottom: 2px solid var(--ultra);
}
h2 {
  font-size: 1.5rem;
  color: var(--ultra);
}
.badge {
  margin-left: auto;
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
ul {
  list-style: none;
  margin: 0;
  padding: var(--s3) 0;
  display: grid;
  gap: var(--s2);
}
li,
.total {
  display: flex;
  justify-content: space-between;
  gap: var(--s3);
}
.total {
  align-items: baseline;
  padding-top: var(--s3);
  border-top: 1px dashed rgb(22 40 92 / 0.45);
  font-weight: 600;
}
.total strong {
  font-family: var(--display);
  font-weight: 400;
  font-size: 1.6rem;
  color: var(--ultra);
}
</style>
