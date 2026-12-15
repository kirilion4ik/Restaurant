<script setup>
import { ref, watch, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink, useRoute } from 'vue-router'
import { api, toCents } from '../api.js'
import { money, tr } from '../i18n.js'
import { addToCart, cart } from '../store/cart.js'
import { setSeo } from '../router.js'
import DishCard from '../components/DishCard.vue'
import SpinPlate from '../components/SpinPlate.vue'
import QtyStepper from '../components/QtyStepper.vue'
import StateBlock from '../components/StateBlock.vue'
import AppIcon from '../components/AppIcon.vue'

const { locale, t } = useI18n()
const route = useRoute()
const dish = ref(null)
const state = ref('loading')
const active = ref(0)
const qty = ref(1)
const added = ref(false)

async function load() {
  state.value = 'loading'
  active.value = 0
  qty.value = 1
  try {
    dish.value = await api(`/dishes/${encodeURIComponent(route.params.slug)}`)
    state.value = 'ready'
  } catch (e) {
    state.value = e.status === 404 ? 'missing' : 'error'
  }
}
watch(() => route.params.slug, load, { immediate: true })
watch([dish, locale], () => {
  if (dish.value) setSeo({ title: tr(dish.value.name, locale.value), description: tr(dish.value.description, locale.value) })
})

// The plate shows the photo picked below it, or the drawing when there are none.
const served = computed(() => ({ ...dish.value, images: dish.value.images.slice(active.value, active.value + 1) }))

function add() {
  addToCart(dish.value, qty.value)
  added.value = true
  cart.open = true
  setTimeout(() => (added.value = false), 2500)
}
</script>

<template>
  <div class="page dish">
    <RouterLink class="back" :to="{ name: 'menu', params: { locale, category: dish?.category_slug ?? null } }">
      <AppIcon name="arrow" :size="18" class="flip" />{{ t('dish.backToMenu') }}
    </RouterLink>

    <StateBlock v-if="state === 'loading' || state === 'error'" :state="state" @retry="load" />
    <StateBlock v-else-if="state === 'missing'" state="empty" :message="t('dish.notFound')">
      <RouterLink class="btn" :to="{ name: 'menu', params: { locale } }">{{ t('notFound.menu') }}</RouterLink>
    </StateBlock>

    <template v-else>
      <article class="sheet">
        <div class="sheet__media">
          <SpinPlate :key="`${dish.id}-${active}`" :dish="served" :alt="tr(dish.name, locale)" />
          <p class="sheet__tip">{{ t('dish.spin') }}</p>
          <div v-if="dish.images.length > 1" class="thumbs" role="group" :aria-label="t('admin.dishes.images')">
            <button
              v-for="(img, i) in dish.images"
              :key="img.id"
              type="button"
              :aria-pressed="i === active"
              :aria-label="`${i + 1} / ${dish.images.length}`"
              @click="active = i"
            >
              <img :src="img.url" alt="" loading="lazy" />
            </button>
          </div>
        </div>

        <div v-rise class="sheet__info paper">
          <div class="sheet__body">
            <p class="sheet__cat">{{ tr(dish.category_name, locale) }}</p>
            <h1 :key="tr(dish.name, locale)" v-letters>{{ tr(dish.name, locale) }}</h1>
            <p class="sheet__desc">{{ tr(dish.description, locale) }}</p>

            <dl class="facts">
              <div v-if="dish.weight_g"><dt>{{ t('dish.weight') }}</dt><dd class="num">{{ t('dish.grams', { n: dish.weight_g }) }}</dd></div>
              <div><dt>{{ t('dish.sku') }}</dt><dd class="num">{{ dish.sku }}</dd></div>
              <div>
                <dt>{{ t('dish.allergens') }}</dt>
                <dd>{{ dish.allergens.length ? dish.allergens.map((a) => t(`allergens.${a}`)).join(', ') : t('dish.noAllergens') }}</dd>
              </div>
              <div v-if="dish.is_vegetarian"><dt>{{ t('dish.vegetarian') }}</dt><dd><AppIcon name="leaf" :size="18" /></dd></div>
            </dl>

            <p class="avail" :class="{ off: !dish.is_available }">
              <AppIcon :name="dish.is_available ? 'check' : 'close'" :size="18" />
              {{ dish.is_available ? t('dish.available') : t('dish.unavailable') }}
            </p>

            <div class="buy">
              <span class="price num">{{ money(toCents(dish.price), locale) }}</span>
              <template v-if="dish.is_available">
                <QtyStepper v-model="qty" :label="t('dish.quantity')" />
                <button class="btn" type="button" @click="add">
                  <AppIcon :name="added ? 'check' : 'cart'" :size="18" />{{ added ? t('dish.added') : t('dish.addN') }}
                </button>
              </template>
            </div>
          </div>
        </div>
      </article>

      <section v-if="dish.related.length" class="related" aria-labelledby="related-title">
        <h2 id="related-title" :key="locale" v-letters class="section-title">{{ t('dish.related') }}</h2>
        <div class="grid">
          <DishCard v-for="d in dish.related" :key="d.id" :dish="d" />
        </div>
      </section>
    </template>
  </div>
</template>

<style scoped>
.dish {
  padding-top: calc(var(--bar) + var(--s5));
}
.back {
  display: inline-flex;
  align-items: center;
  gap: var(--s2);
  min-height: 44px;
  font-weight: 600;
  color: var(--ochre);
}
.flip {
  transform: scaleX(-1);
}
.sheet {
  display: grid;
  grid-template-columns: 1.15fr 1fr;
  gap: clamp(1.5rem, 4vw, 4rem);
  align-items: center;
}
.sheet__media {
  min-width: 0;
}
.sheet__tip {
  text-align: center;
  color: var(--ochre);
  font-weight: 500;
}
.thumbs {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--s2);
  margin-top: var(--s3);
}
.thumbs button {
  width: 64px;
  height: 64px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: none;
  cursor: pointer;
  overflow: hidden;
}
.thumbs button[aria-pressed='true'] {
  outline: 3px solid var(--ochre);
  outline-offset: 2px;
}
.thumbs img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.sheet__info {
  box-shadow: var(--shadow-lift);
}
.sheet__body {
  padding: clamp(1.5rem, 4vw, 3rem);
  display: grid;
  gap: var(--s4);
}
.sheet__cat {
  font-weight: 600;
  color: var(--copper);
}
h1 {
  font-size: clamp(1.9rem, 3.6vw, 3.2rem);
}
.sheet__desc {
  font-size: 1.15rem;
  max-width: 55ch;
}
.facts {
  margin: 0;
}
.facts div {
  display: grid;
  grid-template-columns: 9rem 1fr;
  gap: var(--s3);
  padding-block: var(--s2);
  border-top: 1px solid rgb(43 23 16 / 0.2);
}
.facts dt {
  font-weight: 600;
}
.facts dd {
  margin: 0;
}
.avail {
  display: inline-flex;
  align-items: center;
  gap: var(--s2);
  font-weight: 600;
  color: var(--copper);
}
.avail.off {
  color: var(--beet);
}
.buy {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--s4);
}
.price {
  font-family: var(--display);
  font-size: 2.6rem;
  line-height: 1.1;
  margin-right: auto;
}
.related {
  margin-top: var(--s9);
}
.related .grid {
  margin-top: var(--s6);
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(250px, 100%), 1fr));
  gap: var(--s7) var(--s6);
}
@media (max-width: 860px) {
  .sheet {
    grid-template-columns: 1fr;
  }
  .facts div {
    grid-template-columns: 7rem 1fr;
  }
}
</style>
