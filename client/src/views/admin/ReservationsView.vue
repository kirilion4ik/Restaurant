<script setup>
import { ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { api } from '../../api.js'
import { dateTime } from '../../i18n.js'
import StateBlock from '../../components/StateBlock.vue'
import { useAdmin } from './useAdmin.js'

const STATUSES = ['pending', 'confirmed', 'completed', 'cancelled']
const { locale, t } = useI18n()
const { error, notice, fail, ok } = useAdmin()
const scope = ref('upcoming')
const list = ref([])
const state = ref('loading')

async function load() {
  state.value = 'loading'
  try {
    list.value = await api(`/admin/reservations?scope=${scope.value}`)
    state.value = list.value.length ? 'ready' : 'empty'
  } catch {
    state.value = 'error'
  }
}
watch(scope, load, { immediate: true })

async function setStatus(r, status) {
  try {
    await api(`/admin/reservations/${r.id}`, { method: 'PATCH', body: { status } })
    r.status = status
    ok(t('admin.orders.statusSaved'))
  } catch (e) {
    fail(e)
  }
}
</script>

<template>
  <div class="a-head"><h1>{{ t('admin.reservations.title') }}</h1></div>
  <div class="a-tabs" role="group">
    <button type="button" :aria-pressed="scope === 'upcoming'" @click="scope = 'upcoming'">{{ t('admin.reservations.upcoming') }}</button>
    <button type="button" :aria-pressed="scope === 'past'" @click="scope = 'past'">{{ t('admin.reservations.past') }}</button>
  </div>
  <p class="a-msg" role="status">{{ notice }}</p>
  <p v-if="error" class="a-err" role="alert">{{ error }}</p>
  <StateBlock v-if="state === 'loading' || state === 'error'" :state="state" @retry="load" />
  <p v-else-if="state === 'empty'">{{ t('admin.reservations.none') }}</p>
  <div v-else class="a-table-wrap">
    <table class="a-table">
      <thead>
        <tr>
          <th>{{ t('admin.reservations.when') }}</th>
          <th>{{ t('admin.reservations.guests') }}</th>
          <th>{{ t('admin.reservations.contact') }}</th>
          <th>{{ t('admin.orders.comment') }}</th>
          <th>{{ t('admin.orders.status') }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="r in list" :key="r.id">
          <td><strong>{{ dateTime(r.reserved_at, locale) }}</strong></td>
          <td>{{ r.guests }}</td>
          <td>{{ r.name }}<br /><a :href="`tel:${r.phone.replace(/\s/g, '')}`">{{ r.phone }}</a> · <a :href="`mailto:${r.email}`">{{ r.email }}</a></td>
          <td class="comment">{{ r.comment }}</td>
          <td>
            <select class="a-select" :value="r.status" :aria-label="t('admin.orders.status')" @change="setStatus(r, $event.target.value)">
              <option v-for="s in STATUSES" :key="s" :value="s">{{ t(`status.${s}`) }}</option>
            </select>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.comment {
  max-width: 28ch;
  white-space: pre-line;
}
</style>
