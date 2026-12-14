<script setup>
import { ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink } from 'vue-router'
import { api, toCents } from '../../api.js'
import { money, dateTime } from '../../i18n.js'
import StateBlock from '../../components/StateBlock.vue'

const { locale, t } = useI18n()
const list = ref([])
const state = ref('loading')

async function load() {
  state.value = 'loading'
  try {
    list.value = await api('/admin/customers')
    state.value = list.value.length ? 'ready' : 'empty'
  } catch {
    state.value = 'error'
  }
}
onMounted(load)
</script>

<template>
  <div class="a-head"><h1>{{ t('admin.customers.title') }}</h1></div>
  <StateBlock v-if="state === 'loading' || state === 'error'" :state="state" @retry="load" />
  <p v-else-if="state === 'empty'">{{ t('admin.customers.none') }}</p>
  <div v-else class="a-table-wrap">
    <table class="a-table">
      <thead>
        <tr>
          <th>{{ t('admin.customers.name') }}</th>
          <th>{{ t('admin.customers.email') }}</th>
          <th>{{ t('admin.customers.phone') }}</th>
          <th>{{ t('admin.customers.since') }}</th>
          <th class="right">{{ t('admin.customers.orders') }}</th>
          <th class="right">{{ t('admin.customers.spent') }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="c in list" :key="c.id">
          <td>
            <RouterLink :to="{ name: 'admin-customer', params: { locale, id: c.id } }">{{ c.first_name }} {{ c.last_name }}</RouterLink>
            <span v-if="c.role === 'admin'" class="a-badge">{{ t('admin.customers.admin') }}</span>
          </td>
          <td>{{ c.email }}</td>
          <td>{{ c.phone }}</td>
          <td>{{ dateTime(c.created_at, locale) }}</td>
          <td class="right">{{ c.orders }}</td>
          <td class="right">{{ money(toCents(c.spent), locale) }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
