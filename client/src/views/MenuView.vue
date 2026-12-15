<script setup>
import { ref, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { api } from '../api.js'
import { tr } from '../i18n.js'
import { site } from '../store/settings.js'
import { setSeo } from '../router.js'
import PageHead from '../components/PageHead.vue'
import DishCard from '../components/DishCard.vue'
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
    <div class="bar">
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

    </div>

    <StateBlock v-if="state === 'loading' || state === 'error'" :state="state" @retry="load" />
    <StateBlock v-else-if="state === 'empty'" state="empty" :message="t('menu.empty')">
      <button class="btn btn--outline btn--small" type="button" @click="router.replace({ query: {} })">{{ t('menu.resetFilters') }}</button>
    </StateBlock>
    <template v-else>
      <section v-for="g in groups" :key="g.key" class="group" :aria-label="g.title || undefined">
        <h2 v-if="g.title" :key="g.title" v-letters class="group__title">{{ g.title }}</h2>
        <div class="grid">
          <DishCard v-for="d in g.items" :key="d.id" :dish="d" />
        </div>
      </section>
    </template>
  </div>
</template>

<style scoped>
.bar {
  color-scheme: light;
  position: sticky;
  top: 12px;
  z-index: 10;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--s2) var(--s4);
  margin-bottom: var(--s7);
  padding: var(--s2);
  border-radius: 34px;
  background: var(--engobe);
  color: var(--umber);
  box-shadow: var(--shadow);
}
.bar :focus-visible {
  outline-color: var(--beet);
}
.tabs {
  display: flex;
  overflow-x: auto;
  scrollbar-width: none;
}
.tabs a {
  display: inline-flex;
  align-items: center;
  flex: none;
  min-height: 46px;
  padding: 0 var(--s4);
  border-radius: 999px;
  font-weight: 600;
  text-decoration: none;
  transition: background-color 0.3s, color 0.3s;
}
.tabs a:hover {
  background: rgb(242 177 52 / 0.45);
}
.tabs a.on {
  background: var(--copper);
  color: var(--engobe);
}
.tools {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--s1) var(--s4);
  padding-inline: var(--s3);
}
.check,
.sort {
  display: inline-flex;
  align-items: center;
  gap: var(--s2);
  min-height: 44px;
  font-weight: 500;
}
.check {
  cursor: pointer;
}
.check input {
  width: 20px;
  height: 20px;
  accent-color: var(--copper);
}
.sort select {
  min-height: 44px;
  padding: 0 var(--s3);
  border: 1.5px solid rgb(43 23 16 / 0.4);
  border-radius: 999px;
  background: var(--engobe);
  color-scheme: light;
}
.group + .group {
  margin-top: var(--s9);
}
.group__title {
  margin-bottom: var(--s6);
  font-size: clamp(1.9rem, 5vw, 4rem);
  color: var(--ochre);
}
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(260px, 100%), 1fr));
  gap: var(--s8) var(--s7);
}
@media (max-width: 700px) {
  .bar {
    position: static;
    border-radius: 28px;
  }
  .tabs {
    max-width: 100%;
  }
  .sort span {
    position: absolute;
    clip-path: inset(50%);
  }
}
</style>
