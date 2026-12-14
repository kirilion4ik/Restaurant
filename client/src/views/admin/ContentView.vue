<script setup>
import { ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { api } from '../../api.js'
import { loadSite } from '../../store/settings.js'
import StateBlock from '../../components/StateBlock.vue'
import LangFields from '../../components/admin/LangFields.vue'
import { useAdmin } from './useAdmin.js'

const { t } = useI18n()
const home = useAdmin()
const contacts = useAdmin()
const data = ref(null)
const state = ref('loading')

async function load() {
  state.value = 'loading'
  try {
    data.value = await api('/admin/settings')
    state.value = 'ready'
  } catch {
    state.value = 'error'
  }
}
onMounted(load)

async function save(key, feedback) {
  try {
    data.value[key] = await api(`/admin/settings/${key}`, { method: 'PUT', body: data.value[key] })
    feedback.ok()
    loadSite()
  } catch (e) {
    feedback.fail(e)
  }
}
</script>

<template>
  <div class="a-head"><h1>{{ t('admin.content.title') }}</h1></div>
  <StateBlock v-if="state !== 'ready'" :state="state" @retry="load" />
  <div v-else class="layout">
    <form class="a-panel a-form" @submit.prevent="save('home', home)">
      <h2>{{ t('admin.content.home') }}</h2>
      <LangFields v-model="data.home.hero_title" :label="t('admin.content.heroTitle')" required :max="120" />
      <LangFields v-model="data.home.hero_text" :label="t('admin.content.heroText')" multiline :max="400" />
      <LangFields v-model="data.home.about_title" :label="t('admin.content.aboutTitle')" required :max="120" />
      <LangFields v-model="data.home.about_text" :label="t('admin.content.aboutText')" multiline :max="3000" />
      <button class="plate plate--ultra plate--small" type="submit">{{ t('common.save') }}</button>
      <p class="a-msg" role="status">{{ home.notice.value }}</p>
      <p v-if="home.error.value" class="a-err" role="alert">{{ home.error.value }}</p>
    </form>

    <form class="a-panel a-form" @submit.prevent="save('contacts', contacts)">
      <h2>{{ t('admin.content.contacts') }}</h2>
      <label class="field"><span class="field__label">{{ t('admin.content.name') }}</span><input v-model="data.contacts.name" class="input" required maxlength="80" /></label>
      <label class="field"><span class="field__label">{{ t('admin.content.address') }}</span><input v-model="data.contacts.address" class="input" required maxlength="200" /></label>
      <div class="a-row">
        <label class="field"><span class="field__label">{{ t('admin.content.phone') }}</span><input v-model="data.contacts.phone" class="input" type="tel" required maxlength="32" /></label>
        <label class="field"><span class="field__label">{{ t('admin.content.email') }}</span><input v-model="data.contacts.email" class="input" type="email" required maxlength="200" /></label>
      </div>
      <LangFields v-model="data.contacts.hours" :label="t('admin.content.hours')" required :max="120" />
      <label class="field"><span class="field__label">{{ t('admin.content.mapUrl') }}</span><input v-model="data.contacts.map_url" class="input" type="url" pattern="https://.*" maxlength="500" /></label>
      <label class="a-check"><input v-model="data.contacts.demo" type="checkbox" />{{ t('admin.content.demo') }}</label>
      <button class="plate plate--ultra plate--small" type="submit">{{ t('common.save') }}</button>
      <p class="a-msg" role="status">{{ contacts.notice.value }}</p>
      <p v-if="contacts.error.value" class="a-err" role="alert">{{ contacts.error.value }}</p>
    </form>
  </div>
</template>

<style scoped>
.layout {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--s5);
  align-items: start;
}
.a-form > .plate {
  justify-self: start;
}
@media (max-width: 1100px) {
  .layout {
    grid-template-columns: 1fr;
  }
}
</style>
