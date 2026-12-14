
<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { api } from '../../api.js'
import { tr } from '../../i18n.js'
import StateBlock from '../../components/StateBlock.vue'
import AppIcon from '../../components/AppIcon.vue'
import LangFields from '../../components/admin/LangFields.vue'
import { useAdmin } from './useAdmin.js'

const ALLERGENS = ['gluten', 'milk', 'egg', 'fish', 'nuts', 'soy', 'celery', 'mustard', 'sesame', 'crustaceans']
const { locale, t } = useI18n()
const route = useRoute()
const router = useRouter()
const { error, notice, fail, ok } = useAdmin()
const state = ref('loading')
const categories = ref([])
const images = ref([])
const saving = ref(false)
const uploading = ref(false)
const isNew = computed(() => route.params.id === 'new')

const blank = () => ({
  category_id: null, slug: '', sku: '', name: { lv: '', ru: '', en: '' }, description: { lv: '', ru: '', en: '' },
  price: '', weight_g: '', allergens: [], is_vegetarian: false, is_available: true, is_featured: false, sort_order: 0
})
const form = reactive(blank())

async function load() {
  state.value = 'loading'
  try {
    categories.value = await api('/admin/categories')
    Object.assign(form, blank())
    images.value = []
    if (!isNew.value) {
      const d = await api(`/admin/dishes/${route.params.id}`)
      Object.assign(form, { ...d, weight_g: d.weight_g ?? '' })
      images.value = d.images
    } else {
      form.category_id = categories.value[0]?.id ?? null
    }
    state.value = 'ready'
  } catch (e) {
    state.value = 'error'
    fail(e)
  }
}
watch(() => route.params.id, load, { immediate: true })

function slugify() {
  if (form.slug) return
  form.slug = (form.name.en || form.name.lv).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

async function save() {
  saving.value = true
  const body = { ...form, weight_g: form.weight_g === '' ? null : Number(form.weight_g), sort_order: Number(form.sort_order) || 0 }
  try {
    if (isNew.value) {
      const { id } = await api('/admin/dishes', { method: 'POST', body })
      ok(t('admin.dishes.created'))
      router.replace({ name: 'admin-dish', params: { locale: locale.value, id } })
    } else {
      await api(`/admin/dishes/${route.params.id}`, { method: 'PUT', body })
      ok()
    }
  } catch (e) {
    fail(e)
  } finally {
    saving.value = false
  }
}

async function upload(event) {
  const file = event.target.files[0]
  event.target.value = ''
  if (!file) return
  if (file.size > 5 * 1024 * 1024) return fail({ data: { error: 'too_large' } })
  uploading.value = true
  try {
    images.value.push(await api(`/admin/dishes/${route.params.id}/images`, { method: 'POST', body: file, raw: file }))
    ok()
  } catch (e) {
    fail(e)
  } finally {
    uploading.value = false
  }
}

async function removeImage(img) {
  try {
    await api(`/admin/images/${img.id}`, { method: 'DELETE' })
    images.value = images.value.filter((i) => i.id !== img.id)
  } catch (e) {
    fail(e)
  }
}
</script>

<template>
  <div class="a-head">
    <h1>{{ isNew ? t('admin.dishes.new') : tr(form.name, locale) || t('admin.dishes.title') }}</h1>
    <RouterLink class="plate plate--outline plate--small" :to="{ name: 'admin-dishes', params: { locale } }">{{ t('common.back') }}</RouterLink>
  </div>
  <StateBlock v-if="state !== 'ready'" :state="state" @retry="load" />
  <form v-else class="layout" @submit.prevent="save">
    <div class="a-panel a-form">
      <LangFields v-model="form.name" :label="t('admin.dishes.name')" required :max="120" @change="slugify" />
      <LangFields v-model="form.description" :label="t('admin.dishes.description')" multiline :max="1000" />
      <fieldset class="allergens">
        <legend class="field__label">{{ t('admin.dishes.allergens') }}</legend>
        <label v-for="a in ALLERGENS" :key="a" class="a-check">
          <input v-model="form.allergens" type="checkbox" :value="a" />{{ t(`allergens.${a}`) }}
        </label>
      </fieldset>
    </div>

    <div class="side">
      <div class="a-panel a-form">
        <label class="field">
          <span class="field__label">{{ t('admin.dishes.category') }}</span>
          <select v-model="form.category_id" class="input" required>
            <option v-for="c in categories" :key="c.id" :value="c.id">{{ tr(c.name, locale) }}</option>
          </select>
        </label>
        <div class="a-row">
          <label class="field"><span class="field__label">{{ t('admin.dishes.price') }}</span><input v-model="form.price" class="input num" inputmode="decimal" required pattern="\d{1,8}([.,]\d{1,2})?" /></label>
          <label class="field"><span class="field__label">{{ t('admin.dishes.weight') }}</span><input v-model="form.weight_g" class="input num" type="number" min="1" max="5000" /></label>
        </div>
        <div class="a-row">
          <label class="field"><span class="field__label">{{ t('admin.dishes.sku') }}</span><input v-model="form.sku" class="input" required maxlength="32" /></label>
          <label class="field"><span class="field__label">{{ t('admin.dishes.sort') }}</span><input v-model="form.sort_order" class="input num" type="number" min="0" max="9999" /></label>
        </div>
        <label class="field">
          <span class="field__label">{{ t('admin.dishes.slug') }}</span>
          <input v-model="form.slug" class="input" required pattern="[a-z0-9-]+" maxlength="80" :title="t('admin.dishes.slugHint')" />
        </label>
        <label class="a-check"><input v-model="form.is_available" type="checkbox" />{{ t('admin.dishes.available') }}</label>
        <label class="a-check"><input v-model="form.is_featured" type="checkbox" />{{ t('admin.dishes.featured') }}</label>
        <label class="a-check"><input v-model="form.is_vegetarian" type="checkbox" />{{ t('admin.dishes.vegetarian') }}</label>
        <button class="plate plate--ultra" type="submit" :disabled="saving">{{ saving ? t('common.saving') : t('common.save') }}</button>
        <p class="a-msg" role="status">{{ notice }}</p>
        <p v-if="error" class="a-err" role="alert">{{ error }}</p>
      </div>

      <div class="a-panel">
        <h2>{{ t('admin.dishes.images') }}</h2>
        <p v-if="isNew">{{ t('admin.dishes.saveFirst') }}</p>
        <template v-else>
          <ul class="images">
            <li v-for="img in images" :key="img.id">
              <img :src="img.url" alt="" />
              <button class="a-icon danger" type="button" :aria-label="t('admin.dishes.deleteImage')" @click="removeImage(img)"><AppIcon name="trash" :size="18" /></button>
            </li>
          </ul>
          <label class="plate plate--outline plate--small upload">
            <AppIcon name="image" :size="16" />{{ uploading ? t('admin.dishes.uploading') : t('admin.dishes.upload') }}
            <input class="visually-hidden" type="file" accept="image/jpeg,image/png,image/webp" :disabled="uploading" @change="upload" />
          </label>
          <p class="hint">{{ t('admin.dishes.uploadHint') }}</p>
        </template>
      </div>
    </div>
  </form>
</template>

<style scoped>
.layout {
  display: grid;
  grid-template-columns: 1.4fr 1fr;
  gap: var(--s5);
  align-items: start;
}
.side {
  display: grid;
  gap: var(--s5);
}
.allergens {
  border: 0;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 0 var(--s3);
}
.allergens legend {
  margin-bottom: var(--s2);
}
.images {
  list-style: none;
  margin: 0 0 var(--s4);
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(110px, 1fr));
  gap: var(--s3);
}
.images li {
  position: relative;
}
.images img {
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  border-radius: 6px;
}
.images button {
  position: absolute;
  top: 4px;
  right: 4px;
  background: var(--paper);
}
.upload {
  cursor: pointer;
}
.upload:focus-within {
  outline: 2px solid var(--ultra);
  outline-offset: 3px;
}
.hint {
  margin-top: var(--s2);
  font-size: 0.85rem;
  color: var(--ultra);
}
@media (max-width: 1000px) {
  .layout {
    grid-template-columns: 1fr;
  }
}
</style>
