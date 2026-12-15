<script setup>
import { ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink } from 'vue-router'
import { api, toCents } from '../../api.js'
import { money, dateTime, tr } from '../../i18n.js'
import StateBlock from '../../components/StateBlock.vue'

const { locale, t } = useI18n()
const stats = ref(null)
const state = ref('loading')

async function load() {
  state.value = 'loading'
  try {
    stats.value = await api('/admin/stats')
    state.value = 'ready'
  } catch {
    state.value = 'error'
  }
}
onMounted(load)
</script>

<template>
  <div class="a-head"><h1>{{ t('admin.nav.dashboard') }}</h1></div>
  <StateBlock v-if="state !== 'ready'" :state="state" @retry="load" />
  <template v-else>
    <dl class="ledger">
      <div><dt>{{ t('admin.dashboard.orders') }}</dt><dd class="num">{{ stats.orders }}</dd></div>
      <div><dt>{{ t('admin.dashboard.revenue') }} <small>({{ t('admin.dashboard.revenueNote') }})</small></dt><dd class="num">{{ money(toCents(stats.revenue), locale) }}</dd></div>
      <div><dt>{{ t('admin.dashboard.dishes') }}</dt><dd class="num">{{ stats.dishes }}</dd></div>
      <div>
        <dt>{{ t('admin.dashboard.pending') }}</dt>
        <dd class="num"><RouterLink :to="{ name: 'admin-orders', params: { locale }, query: { status: 'pending' } }">{{ stats.pending_orders }}</RouterLink></dd>
      </div>
      <div>
        <dt>{{ t('admin.dashboard.pendingReservations') }}</dt>
        <dd class="num"><RouterLink :to="{ name: 'admin-reservations', params: { locale } }">{{ stats.pending_reservations }}</RouterLink></dd>
      </div>
    </dl>

    <div class="cols">
      <section class="a-panel" aria-labelledby="latest">
        <h2 id="latest">{{ t('admin.dashboard.latest') }}</h2>
        <p v-if="!stats.latest.length">{{ t('admin.dashboard.none') }}</p>
        <div v-else class="a-table-wrap">
          <table class="a-table">
            <tbody>
              <tr v-for="o in stats.latest" :key="o.id">
                <td><RouterLink :to="{ name: 'admin-order', params: { locale, id: o.id } }">#{{ o.id }}</RouterLink></td>
                <td>{{ o.first_name }} {{ o.last_name }}</td>
                <td>{{ dateTime(o.created_at, locale) }}</td>
                <td><span class="a-badge" :data-status="o.status">{{ t(`status.${o.status}`) }}</span></td>
                <td class="right">{{ money(toCents(o.total), locale) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
      <section class="a-panel" aria-labelledby="popular">
        <h2 id="popular">{{ t('admin.dashboard.popular') }}</h2>
        <p v-if="!stats.popular.length">{{ t('admin.dashboard.none') }}</p>
        <ol v-else class="popular">
          <li v-for="d in stats.popular" :key="d.id">
            <RouterLink :to="{ name: 'admin-dish', params: { locale, id: d.id } }">{{ tr(d.name, locale) }}</RouterLink>
            <span class="num">{{ t('admin.dashboard.sold', { n: d.sold }) }}</span>
          </li>
        </ol>
      </section>
    </div>
  </template>
</template>

<style scoped>
.ledger {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  margin: 0 0 var(--s6);
  border-top: 2px solid var(--glaze);
  border-bottom: 2px solid var(--glaze);
}
.ledger div {
  padding: var(--s4);
  border-right: 1px solid rgb(17 67 42 / 0.25);
}
.ledger div:last-child {
  border-right: 0;
}
.ledger dt {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--glaze);
}
.ledger dd {
  margin: var(--s1) 0 0;
  font-family: var(--display);
  font-size: 2rem;
  color: var(--umber);
}
.ledger dd a {
  color: inherit;
}
.cols {
  display: grid;
  grid-template-columns: 1.6fr 1fr;
  gap: var(--s5);
  align-items: start;
}
.popular {
  margin: 0;
  padding-left: 1.4em;
  display: grid;
  gap: var(--s2);
}
.popular li span {
  float: right;
  color: var(--glaze);
}
.popular a {
  color: var(--glaze);
  font-weight: 600;
}
@media (max-width: 1100px) {
  .ledger {
    grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  }
  .cols {
    grid-template-columns: 1fr;
  }
}
</style>
