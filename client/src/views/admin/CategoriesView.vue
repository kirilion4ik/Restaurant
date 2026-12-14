<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { api } from '../../api.js'
import { tr } from '../../i18n.js'
import StateBlock from '../../components/StateBlock.vue'
import AppIcon from '../../components/AppIcon.vue'
import LangFields from '../../components/admin/LangFields.vue'
import { useAdmin } from './useAdmin.js'

const { locale, t } = useI18n()
const { error, notice, fail, ok } = useAdmin()
const list = ref([])
const state = ref('loading')
const editing = ref(null)
const blank = () => ({ id: null, slug: '', name: { lv: '', ru: '', en: '' }, description: { lv: '', ru: '', en: '' }, sort_order: 0, is_active: true })
const form = reactive(blank())

async function load() {
  state.value = 'loading'
  try {
    list.value = await api('/admin/categories')
    state.value = 'ready'
  } catch {
    state.value = 'error'
  }
}
onMounted(load)

function edit(c) {
  Object.assign(form, blank(), c ? JSON.parse(JSON.stringify(c)) : { sort_order: list.value.length })
  editing.value = c ? c.id : 'new'
}

async function save() {
  const body = { ...form, sort_order: Number(form.sort_order) || 0 }
  try {
    if (editing.value === 'new') await api('/admin/categories', { method: 'POST', body })
    else await api(`/admin/categories/${form.id}`, { method: 'PUT', body })
    editing.value = null
    ok()
    load()
  } catch (e) {
    fail(e)
  }
}

async function remove(c) {
  if (!confirm(t('admin.categories.deleteConfirm', { name: tr(c.name, locale.value) }))) return
  try {
    await api(`/admin/categories/${c.id}`, { method: 'DELETE' })
    ok()
    load()
  } catch (e) {
    fail(e)
  }
}
</script>

<template>
  <div class="a-head">
    <h1>{{ t('admin.categories.title') }}</h1>
    <button class="plate plate--ultra plate--small" type="button" @click="edit(null)"><AppIcon name="plus" :size="16" />{{ t('admin.categories.new') }}</button>
  </div>
  <p class="a-msg" role="status">{{ notice }}</p>
  <p v-if="error" class="a-err" role="alert">{{ error }}</p>

  <form v-if="editing" class="a-panel a-form edit" @submit.prevent="save">
    <h2>{{ editing === 'new' ? t('admin.categories.new') : tr(form.name, locale) }}</h2>
    <LangFields v-model="form.name" :label="t('admin.categories.name')" required :max="80" />
    <LangFields v-model="form.description" :label="t('admin.categories.description')" multiline :max="300" />
    <div class="a-row">
      <label class="field"><span class="field__label">{{ t('admin.categories.slug') }}</span><input v-model="form.slug" class="input" required pattern="[a-z0-9-]+" maxlength="80" :title="t('admin.dishes.slugHint')" /></label>
      <label class="field"><span class="field__label">{{ t('admin.categories.sort') }}</span><input v-model="form.sort_order" class="input" type="number" min="0" max="9999" /></label>
    </div>
    <label class="a-check"><input v-model="form.is_active" type="checkbox" />{{ t('admin.categories.active') }}</label>
    <div class="actions">
      <button class="plate plate--ultra plate--small" type="submit">{{ t('common.save') }}</button>
      <button class="plate plate--outline plate--small" type="button" @click="editing = null">{{ t('common.cancel') }}</button>
    </div>
  </form>

  <StateBlock v-if="state !== 'ready'" :state="state" @retry="load" />
  <div v-else class="a-table-wrap">
    <table class="a-table">
      <thead>
        <tr>
          <th>{{ t('admin.categories.sort') }}</th>
          <th>{{ t('admin.categories.name') }}</th>
          <th>{{ t('admin.categories.slug') }}</th>
          <th>{{ t('admin.categories.dishes') }}</th>
          <th>{{ t('admin.categories.active') }}</th>
          <th><span class="visually-hidden">{{ t('common.edit') }}</span></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="c in list" :key="c.id">
          <td>{{ c.sort_order }}</td>
          <td>{{ tr(c.name, locale) }}</td>
          <td>{{ c.slug }}</td>
          <td>{{ c.dish_count }}</td>
          <td>{{ c.is_active ? t('common.yes') : t('common.no') }}</td>
          <td class="right">
            <button class="a-icon" type="button" :aria-label="t('common.edit')" @click="edit(c)"><AppIcon name="edit" :size="18" /></button>
            <button class="a-icon danger" type="button" :aria-label="t('common.delete')" :disabled="c.dish_count > 0" :title="c.dish_count ? t('admin.errors.in_use') : ''" @click="remove(c)"><AppIcon name="trash" :size="18" /></button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.edit {
  margin-bottom: var(--s5);
  max-width: 760px;
}
.actions {
  display: flex;
  gap: var(--s3);
}
.a-icon:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}
</style>
