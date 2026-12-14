<script setup>
import { ref, watch, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink, useRoute } from 'vue-router'
import { api, toCents } from '../api.js'
import { money, tr } from '../i18n.js'
import { addToCart, cart } from '../store/cart.js'
import { setSeo } from '../router.js'
import DishLabel from '../components/DishLabel.vue'
import LindenSeal from '../components/LindenSeal.vue'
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

const image = computed(() => dish.value?.images[active.value]?.url)

function add() {
  addToCart(dish.value, qty.value)
  added.value = true
  cart.open = true
  setTimeout(() => (added.value = false), 2500)
}
</script>

<template>
  <div class="page dish">
    <RouterLink class="back" :to="{ name: 'menu', params: { locale, category: dish?.category_slug } }">
      <AppIcon name="arrow" :size="18" class="flip" />{{ t('dish.backToMenu') }}
    </RouterLink>

    <StateBlock v-if="state === 'loading' || state === 'error'" :state="state" @retry="load" />
    <StateBlock v-else-if="state === 'missing'" state="empty" :message="t('dish.notFound')">
      <RouterLink class="plate plate--gold" :to="{ name: 'menu', params: { locale } }">{{ t('notFound.menu') }}</RouterLink>
    </StateBlock>

    <template v-else>
      <article class="sheet">
        <div class="sheet__media">
          <div class="sheet__photo rule-frame">
            <img v-if="image" :src="image" :alt="tr(dish.name, locale)" width="900" height="675" />
            <LindenSeal v-else class="sheet__seal" />
          </div>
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

        <div class="sheet__info paper">
          <div class="stripes" aria-hidden="true" />
          <div class="sheet__body">
            <p class="sheet__cat">{{ tr(dish.category_name, locale) }}</p>
            <h1>{{ tr(dish.name, locale) }}</h1>
            <p class="sheet__desc">{{ tr(dish.description, locale) }}</p>

            <dl class="facts">
              <div v-if="dish.weight_g"><dt>{{ t('dish.weight') }}</dt><dd class="num">{{ dish.weight_g }} g</dd></div>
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
                <button class="plate" type="button" @click="add">
                  <AppIcon :name="added ? 'check' : 'cart'" :size="18" />{{ added ? t('dish.added') : t('dish.addN') }}
                </button>
              </template>
            </div>
          </div>
          <div class="stripes" aria-hidden="true" />
        </div>
      </article>

      <section v-if="dish.related.length" class="related" aria-labelledby="related-title">
        <h2 id="related-title" class="section-title">{{ t('dish.related') }}</h2>
        <div class="grid">
          <DishLabel v-for="d in dish.related" :key="d.id" :dish="d" />
        </div>
      </section>
    </template>
  </div>
</template>

<style scoped>
.dish {
  padding-top: var(--s6);
}
.back {
  display: inline-flex;
  align-items: center;
  gap: var(--s2);
  min-height: 44px;
  font-weight: 600;
  color: var(--gold);
  text-decoration: none;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  font-size: 0.85rem;
}
.back:hover {
  text-decoration: underline;
}
.flip {
  transform: scaleX(-1);
}
.sheet {
  margin-top: var(--s5);
  display: grid;
  grid-template-columns: 1.1fr 1fr;
  gap: clamp(1.5rem, 4vw, 3.5rem);
  align-items: start;
}
.sheet__photo {
  aspect-ratio: 4 / 3;
  display: grid;
  place-items: center;
  overflow: hidden;
  padding: 8px;
}
.sheet__photo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.sheet__seal {
  width: 46%;
  color: var(--gold);
}
.thumbs {
  display: flex;
  gap: var(--s2);
  margin-top: var(--s3);
  flex-wrap: wrap;
}
.thumbs button {
  width: 76px;
  height: 58px;
  padding: 0;
  border: 1px solid rgb(233 185 73 / 0.5);
  background: none;
  cursor: pointer;
  overflow: hidden;
}
.thumbs button[aria-pressed='true'] {
  outline: 2px solid var(--gold);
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
  padding: clamp(1.5rem, 4vw, 2.75rem);
  display: grid;
  gap: var(--s4);
}
.sheet__cat {
  font-size: 0.8rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--ultra);
}
h1 {
  font-size: clamp(2.2rem, 4.5vw, 3.4rem);
  text-transform: uppercase;
  color: var(--ultra);
}
.sheet__desc {
  font-size: 1.1rem;
  max-width: 55ch;
}
.facts {
  margin: 0;
  display: grid;
  gap: 0;
  border-top: 1px solid var(--ultra);
}
.facts div {
  display: grid;
  grid-template-columns: 9rem 1fr;
  gap: var(--s3);
  padding-block: var(--s2);
  border-bottom: 1px dashed rgb(22 40 92 / 0.45);
}
.facts dt {
  font-weight: 600;
  color: var(--ultra);
}
.facts dd {
  margin: 0;
}
.avail {
  display: inline-flex;
  align-items: center;
  gap: var(--s2);
  font-weight: 600;
  color: var(--ultra);
}
.avail.off {
  color: var(--carmine);
}
.buy {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--s4);
  padding-top: var(--s4);
  border-top: 2px solid var(--ultra);
}
.price {
  font-family: var(--display);
  font-size: 2.6rem;
  color: var(--ultra);
  margin-right: auto;
}
.related {
  margin-top: var(--s9);
}
.related .grid {
  margin-top: var(--s6);
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: var(--s6) var(--s5);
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
