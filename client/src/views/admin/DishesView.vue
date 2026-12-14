<script setup>
import { ref, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink } from 'vue-router'
import { api, toCents } from '../../api.js'
import { money, tr } from '../../i18n.js'
import StateBlock from '../../components/StateBlock.vue'
import AppIcon from '../../components/AppIcon.vue'
import { useAdmin } from './useAdmin.js'

const { locale, t } = useI18n()
const { error, notice, fail, ok } = useAdmin()
const dishes = ref([])
const state = ref('loading')
const filter = ref('')

async function load() {
  state.value = 'loading'
  try {
    dishes.value = await api('/admin/dishes')
    state.value = 'ready'
  } catch {
    state.value = 'error'
  }
}
onMounted(load)

const shown = computed(() => {
  const q = filter.value.trim().toLowerCase()
  if (!q) return dishes.value
  return dishes.value.filter((d) => d.sku.toLowerCase().includes(q) || Object.values(d.name).some((n) => n.toLowerCase().includes(q)))
})

async function patch(d, body, message) {
  try {
    await api(`/admin/dishes/${d.id}`, { method: 'PATCH', body })
    Object.assign(d, body)
    ok(message)
  } catch (e) {
    fail(e)
    load()
  }
}

function savePrice(d, value) {
  const price = value.trim().replace(',', '.')
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(price)) return fail({ data: { error: 'invalid_field' } })
  if (toCents(price) !== toCents(d.price)) patch(d, { price: (toCents(price) / 100).toFixed(2) }, t('admin.dishes.priceSaved'))
}

async function remove(d) {
  if (!confirm(t('admin.dishes.deleteConfirm', { name: tr(d.name, locale.value) }))) return
  try {
    await api(`/admin/dishes/${d.id}`, { method: 'DELETE' })
    dishes.value = dishes.value.filter((x) => x.id !== d.id)
    ok()
  } catch (e) {
    fail(e)
  }
}
</script>

<template>
  <div class="a-head">
    <h1>{{ t('admin.dishes.title') }}</h1>
    <RouterLink class="plate plate--ultra plate--small" :to="{ name: 'admin-dish', params: { locale, id: 'new' } }"><AppIcon name="plus" :size="16" />{{ t('admin.dishes.new') }}</RouterLink>
  </div>
  <div class="bar">
    <label class="visually-hidden" for="dish-filter">{{ t('admin.dishes.filter') }}</label>
    <input id="dish-filter" v-model="filter" class="input" type="search" :placeholder="t('admin.dishes.filter')" />
    <p class="a-msg" role="status">{{ notice }}</p>
    <p v-if="error" class="a-err" role="alert">{{ error }}</p>
  </div>
  <StateBlock v-if="state !== 'ready'" :state="state" @retry="load" />
  <div v-else class="a-table-wrap">
    <table class="a-table">
      <thead>
        <tr>
          <th>{{ t('admin.dishes.sku') }}</th>
          <th>{{ t('admin.dishes.name') }}</th>
          <th>{{ t('admin.dishes.category') }}</th>
          <th>{{ t('admin.dishes.price') }}</th>
          <th>{{ t('admin.dishes.available') }}</th>
          <th>{{ t('admin.dishes.featured') }}</th>
          <th><span class="visually-hidden">{{ t('common.edit') }}</span></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="d in shown" :key="d.id">
          <td>{{ d.sku }}</td>
          <td>
            <RouterLink :to="{ name: 'admin-dish', params: { locale, id: d.id } }">{{ tr(d.name, locale) }}</RouterLink>
            <AppIcon v-if="d.images.length" name="image" :size="14" class="has-img" />
          </td>
          <td>{{ tr(d.category_name, locale) }}</td>
          <td>
            <input
              class="input a-price num"
              inputmode="decimal"
              :value="d.price"
              :aria-label="`${t('admin.dishes.price')}: ${tr(d.name, locale)}`"
              @change="savePrice(d, $event.target.value)"
            />
          </td>
          <td>
            <label class="a-check">
              <input type="checkbox" :checked="d.is_available" @change="patch(d, { is_available: $event.target.checked })" />
              <span class="visually-hidden">{{ t('admin.dishes.available') }}</span>
            </label>
          </td>
          <td>{{ d.is_featured ? t('common.yes') : '' }}</td>
          <td class="right">
            <RouterLink class="a-icon" :to="{ name: 'admin-dish', params: { locale, id: d.id } }" :aria-label="t('common.edit')"><AppIcon name="edit" :size="18" /></RouterLink>
            <button class="a-icon danger" type="button" :aria-label="t('common.delete')" @click="remove(d)"><AppIcon name="trash" :size="18" /></button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--s4);
  margin-bottom: var(--s4);
}
.bar .input {
  max-width: 320px;
}
.has-img {
  display: inline;
  vertical-align: middle;
  margin-left: 4px;
  color: var(--ultra);
}
</style>
