<script setup>
import { ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { api } from '../api.js'
import PageHead from '../components/PageHead.vue'
import DishLabel from '../components/DishLabel.vue'
import StateBlock from '../components/StateBlock.vue'

const { locale, t } = useI18n()
const route = useRoute()
const router = useRouter()
const q = ref('')
const results = ref([])
const state = ref('idle')

async function load() {
  q.value = typeof route.query.q === 'string' ? route.query.q : ''
  if (!q.value.trim()) return (state.value = 'idle')
  state.value = 'loading'
  try {
    results.value = await api(`/dishes?q=${encodeURIComponent(q.value.trim())}`)
    state.value = results.value.length ? 'ready' : 'empty'
  } catch {
    state.value = 'error'
  }
}
watch(() => route.query.q, load, { immediate: true })

function submit() {
  router.replace({ query: { q: q.value.trim() || undefined } })
}
</script>

<template>
  <PageHead :title="t('search.title')">
    <form class="search" role="search" @submit.prevent="submit">
      <label class="visually-hidden" for="search-page">{{ t('search.title') }}</label>
      <input id="search-page" v-model="q" type="search" :placeholder="t('search.placeholder')" />
      <button class="plate plate--gold" type="submit">{{ t('search.submit') }}</button>
    </form>
  </PageHead>
  <div class="page">
    <p v-if="state === 'idle'" class="hint">{{ t('search.prompt') }}</p>
    <StateBlock v-else-if="state === 'loading' || state === 'error'" :state="state" @retry="load" />
    <StateBlock v-else-if="state === 'empty'" state="empty" :message="t('search.empty', { q })">
      <RouterLink class="plate plate--outline plate--small" :to="{ name: 'menu', params: { locale } }">{{ t('home.fullMenu') }}</RouterLink>
    </StateBlock>
    <template v-else>
      <p class="count" role="status">{{ t('search.found', results.length) }}</p>
      <div class="grid">
        <DishLabel v-for="d in results" :key="d.id" :dish="d" />
      </div>
    </template>
  </div>
</template>

<style scoped>
.search {
  display: flex;
  gap: var(--s2);
  margin-top: var(--s5);
  max-width: 640px;
}
.search input {
  flex: 1;
  min-height: 48px;
  padding: 0 var(--s4);
  border: 1px solid var(--gold);
  border-radius: 8px;
  background: rgb(244 238 226 / 0.08);
}
.search input::placeholder {
  color: rgb(244 238 226 / 0.72);
}
.hint,
.count {
  margin-bottom: var(--s6);
  font-size: 1.1rem;
}
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: var(--s6) var(--s5);
}
</style>
