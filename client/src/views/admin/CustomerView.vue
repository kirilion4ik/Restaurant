<script setup>
import { ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink, useRoute } from 'vue-router'
import { api, toCents } from '../../api.js'
import { money, dateTime } from '../../i18n.js'
import StateBlock from '../../components/StateBlock.vue'

const { locale, t } = useI18n()
const route = useRoute()
const c = ref(null)
const state = ref('loading')

async function load() {
  state.value = 'loading'
  try {
    c.value = await api(`/admin/customers/${route.params.id}`)
    state.value = 'ready'
  } catch {
    state.value = 'error'
  }
}
onMounted(load)
</script>

<template>
  <div class="a-head">
    <h1>{{ c ? `${c.first_name} ${c.last_name}` : t('admin.customers.title') }}</h1>
    <RouterLink class="plate plate--outline plate--small" :to="{ name: 'admin-customers', params: { locale } }">{{ t('common.back') }}</RouterLink>
  </div>
  <StateBlock v-if="state !== 'ready'" :state="state" @retry="load" />
  <div v-else class="layout">
    <section class="a-panel">
      <dl class="facts">
        <dt>{{ t('admin.customers.email') }}</dt><dd><a :href="`mailto:${c.email}`">{{ c.email }}</a></dd>
        <dt>{{ t('admin.customers.phone') }}</dt><dd>{{ c.phone || '—' }}</dd>
        <dt>{{ t('admin.customers.since') }}</dt><dd>{{ dateTime(c.created_at, locale) }}</dd>
        <dt>{{ t('admin.customers.addresses') }}</dt>
        <dd><p v-for="(a, i) in c.addresses" :key="i">{{ [a.street, a.city, a.postal_code].filter(Boolean).join(', ') }}</p><span v-if="!c.addresses.length">—</span></dd>
      </dl>
    </section>
    <section class="a-panel">
      <h2>{{ t('admin.orders.title') }}</h2>
      <p v-if="!c.orders.length">{{ t('admin.orders.none') }}</p>
      <div v-else class="a-table-wrap">
        <table class="a-table">
          <tbody>
            <tr v-for="o in c.orders" :key="o.id">
              <td><RouterLink :to="{ name: 'admin-order', params: { locale, id: o.id } }">#{{ o.id }}</RouterLink></td>
              <td>{{ dateTime(o.created_at, locale) }}</td>
              <td><span class="a-badge" :data-status="o.status">{{ t(`status.${o.status}`) }}</span></td>
              <td class="right">{{ money(toCents(o.total), locale) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<style scoped>
.layout {
  display: grid;
  grid-template-columns: 1fr 1.4fr;
  gap: var(--s5);
  align-items: start;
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
@media (max-width: 1000px) {
  .layout {
    grid-template-columns: 1fr;
  }
}
</style>
