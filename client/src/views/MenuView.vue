<script setup>
import { ref, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { api } from '../api.js'
import { tr } from '../i18n.js'
import { site } from '../store/settings.js'
import { setSeo } from '../router.js'
import PageHead from '../components/PageHead.vue'
import DishLabel from '../components/DishLabel.vue'
import StateBlock from '../components/StateBlock.vue'

const { locale, t } = useI18n()
const route = useRoute()
const router = useRouter()
const dishes = ref([])
const state = ref('loading')

const sort = computed(() => route.query.sort || 'menu')
const vegetarian = computed(() => route.query.veg === '1')
const category = computed(() => site.categories.find((c) => c.slug === route.params.category))

async function load() {
  state.value = 'loading'
  const params = new URLSearchParams()
  if (route.params.category) params.set('category', route.params.category)
  if (sort.value !== 'menu') params.set('sort', sort.value)
  if (vegetarian.value) params.set('vegetarian', '1')
  try {
    dishes.value = await api(`/dishes?${params}`)
    state.value = dishes.value.length ? 'ready' : 'empty'
  } catch {
    state.value = 'error'
  }
}
watch(() => [route.params.category, route.query.sort, route.query.veg], load, { immediate: true })
watch([category, locale], () => {
  if (category.value) setSeo({ title: `${tr(category.value.name, locale.value)} · ${t('menu.title')}`, description: tr(category.value.description, locale.value) || t('seo.description') })
})

// Group by section when showing the whole menu in menu order.
const groups = computed(() => {
  if (route.params.category || sort.value !== 'menu') return [{ key: 'all', title: null, items: dishes.value }]
  return site.categories
    .map((c) => ({ key: c.slug, title: tr(c.name, locale.value), items: dishes.value.filter((d) => d.category_slug === c.slug) }))
    .filter((g) => g.items.length)
})

function setQuery(patch) {
  router.replace({ query: { ...route.query, ...patch } })
}
</script>

<template>
  <PageHead :title="category ? tr(category.name, locale) : t('menu.title')" :lead="category ? tr(category.description, locale) : ''" />

  <div class="page menu">
    <nav class="tabs" :aria-label="t('home.categories')">
      <RouterLink :to="{ name: 'menu', params: { locale }, query: route.query }" :class="{ on: !route.params.category }">{{ t('menu.all') }}</RouterLink>
      <RouterLink
        v-for="c in site.categories"
        :key="c.id"
        :to="{ name: 'menu', params: { locale, category: c.slug }, query: route.query }"
        :class="{ on: c.slug === route.params.category }"
      >{{ tr(c.name, locale) }}</RouterLink>
    </nav>

    <div class="tools" role="group" :aria-label="t('menu.filters')">
      <label class="check">
        <input type="checkbox" :checked="vegetarian" @change="setQuery({ veg: $event.target.checked ? '1' : undefined })" />
        {{ t('menu.vegetarian') }}
      </label>
      <label class="sort">
        <span>{{ t('menu.sort') }}</span>
        <select :value="sort" @change="setQuery({ sort: $event.target.value === 'menu' ? undefined : $event.target.value })">
          <option value="menu">{{ t('menu.sortMenu') }}</option>
          <option value="price_asc">{{ t('menu.sortPriceAsc') }}</option>
          <option value="price_desc">{{ t('menu.sortPriceDesc') }}</option>
        </select>
      </label>
    </div>

    <StateBlock v-if="state === 'loading' || state === 'error'" :state="state" @retry="load" />
    <StateBlock v-else-if="state === 'empty'" state="empty" :message="t('menu.empty')">
      <button class="plate plate--outline plate--small" type="button" @click="router.replace({ query: {} })">{{ t('menu.resetFilters') }}</button>
    </StateBlock>
    <template v-else>
      <section v-for="g in groups" :key="g.key" class="group" :aria-label="g.title || undefined">
        <h2 v-if="g.title" class="group__title">{{ g.title }}</h2>
        <div class="grid">
          <DishLabel v-for="d in g.items" :key="d.id" :dish="d" />
        </div>
      </section>
    </template>
  </div>
</template>

<style scoped>
.tabs {
  display: flex;
  gap: 0;
  overflow-x: auto;
  border: 1px solid var(--gold);
  scrollbar-width: none;
}
.tabs a {
  flex: 1 0 auto;
  padding: var(--s3) var(--s5);
  text-align: center;
  font-family: var(--display);
  font-size: 1.15rem;
  text-transform: uppercase;
  text-decoration: none;
  white-space: nowrap;
  border-right: 1px solid var(--gold);
  transition: background-color 0.2s, color 0.2s;
}
.tabs a:last-child {
  border-right: 0;
}
.tabs a:hover {
  background: rgb(233 185 73 / 0.12);
}
.tabs a.on {
  background: var(--gold);
  color: var(--ink);
}
.tools {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: var(--s4);
  margin-block: var(--s5) var(--s7);
}
.check {
  display: inline-flex;
  align-items: center;
  gap: var(--s2);
  font-weight: 500;
  cursor: pointer;
  min-height: 44px;
}
.check input {
  width: 20px;
  height: 20px;
  accent-color: var(--gold);
}
.sort {
  display: inline-flex;
  align-items: center;
  gap: var(--s2);
  font-weight: 500;
}
.sort select {
  min-height: 44px;
  padding: 0 var(--s4);
  border: 1px solid var(--gold);
  border-radius: 8px;
  background: var(--ultra);
}
.group + .group {
  margin-top: var(--s8);
}
.group__title {
  font-size: clamp(1.8rem, 3.5vw, 2.6rem);
  color: var(--gold);
  text-transform: uppercase;
  margin-bottom: var(--s5);
  display: flex;
  align-items: center;
  gap: var(--s4);
}
.group__title::after {
  content: '';
  flex: 1;
  height: 1px;
  background: rgb(233 185 73 / 0.5);
}
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: var(--s6) var(--s5);
}
</style>
