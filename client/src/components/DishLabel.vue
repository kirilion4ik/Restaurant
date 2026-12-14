
<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink } from 'vue-router'
import { toCents } from '../api.js'
import { money, tr } from '../i18n.js'
import { addToCart } from '../store/cart.js'
import AppIcon from './AppIcon.vue'
import LindenSeal from './LindenSeal.vue'

const props = defineProps({
  dish: { type: Object, required: true },
  hero: { type: Boolean, default: false },
  headingLevel: { type: String, default: 'h3' }
})
const { locale, t } = useI18n()
const snapping = ref(false)
const image = computed(() => props.dish.images?.[0]?.url)

function add() {
  addToCart(props.dish)
  snapping.value = false
  requestAnimationFrame(() => (snapping.value = true))
}
</script>

<template>
  <article class="label" :class="{ 'label--hero': hero, 'label--off': !dish.is_available, snap: snapping }" @animationend="snapping = false">
    <div class="label__sheet">
      <div class="stripes" aria-hidden="true" />
      <div class="label__body">
        <div class="label__art">
          <img v-if="image" :src="image" :alt="tr(dish.name, locale)" loading="lazy" width="480" height="360" />
          <LindenSeal v-else class="label__seal" />
        </div>
        <component :is="headingLevel" class="label__name">
          <RouterLink :to="{ name: 'dish', params: { locale, slug: dish.slug } }">{{ tr(dish.name, locale) }}</RouterLink>
        </component>
        <p v-if="hero || dish.description" class="label__desc">{{ tr(dish.description, locale) }}</p>
        <p class="label__meta">
          <span v-if="dish.weight_g" class="num">{{ dish.weight_g }} g</span>
          <span v-if="dish.is_vegetarian" class="label__veg"><AppIcon name="leaf" :size="15" />{{ t('dish.vegetarian') }}</span>
        </p>
        <div class="label__foot">
          <span class="label__price num">{{ money(toCents(dish.price), locale) }}</span>
          <button v-if="dish.is_available" class="plate plate--small" type="button" @click="add">
            <AppIcon name="plus" :size="16" />{{ t('dish.add') }}
            <span class="visually-hidden">: {{ tr(dish.name, locale) }}</span>
          </button>
          <span v-else class="label__off">{{ t('dish.unavailable') }}</span>
        </div>
      </div>
      <div class="stripes" aria-hidden="true" />
    </div>
  </article>
</template>

<style scoped>
.label {
  --pink: 9px;
  position: relative;
  color: var(--ink);
  filter: drop-shadow(0 2px 3px rgb(10 14 30 / 0.3)) drop-shadow(0 12px 18px rgb(10 14 30 / 0.28));
  transition: transform 0.35s var(--ease-out), filter 0.35s var(--ease-out);
}
.label:hover {
  transform: translateY(-4px) rotate(-0.4deg);
  filter: drop-shadow(0 4px 5px rgb(10 14 30 / 0.32)) drop-shadow(0 20px 28px rgb(10 14 30 / 0.32));
}
.label__sheet {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: var(--paper);
  /* crimped wrapper ends: pinked left and right edges */
  mask:
    conic-gradient(from 45deg at left, #0000 0 90deg, #000 0) 0 50% / var(--pink) calc(var(--pink) * 1.6) repeat-y,
    conic-gradient(from -135deg at right, #0000 0 90deg, #000 0) 100% 50% / var(--pink) calc(var(--pink) * 1.6) repeat-y,
    linear-gradient(#000 0 0) 50% / calc(100% - 2 * var(--pink) + 1px) 100% no-repeat;
}
.label__body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--s2);
  margin: 8px calc(var(--pink) + 8px);
  padding: var(--s4);
  border: 1px solid var(--ultra);
  outline: 1px solid var(--ultra);
  outline-offset: -5px;
}
.label__art {
  aspect-ratio: 4 / 3;
  margin: calc(var(--s2) * -1) calc(var(--s2) * -1) var(--s2);
  display: grid;
  place-items: center;
  overflow: hidden;
  color: var(--ultra);
  background: repeating-linear-gradient(-45deg, transparent 0 7px, rgb(22 40 92 / 0.06) 7px 8px);
}
.label__art img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.label__seal {
  width: 52%;
}
.label__name {
  font-size: 1.35rem;
  text-transform: uppercase;
  color: var(--ultra);
  line-height: 1.25;
}
.label__name a {
  text-decoration: none;
}
.label__name a:hover {
  text-decoration: underline;
}
.label__name a::after {
  content: '';
  position: absolute;
  inset: 0;
}
.label__desc {
  font-size: 0.92rem;
  line-height: 1.45;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.label__meta {
  display: flex;
  flex-wrap: wrap;
  gap: var(--s3);
  font-size: 0.8rem;
  font-weight: 500;
  color: var(--ultra);
}
.label__veg {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.label__foot {
  margin-top: auto;
  padding-top: var(--s3);
  border-top: 1px dashed rgb(22 40 92 / 0.5);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--s3);
}
.label__foot .plate {
  position: relative;
  z-index: 1;
}
.label__price {
  font-family: var(--display);
  font-size: 1.6rem;
  color: var(--ultra);
}
.label__off {
  font-size: 0.8rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--carmine);
}
.label--off .label__art {
  filter: grayscale(1);
  opacity: 0.6;
}

.label--hero .label__art {
  aspect-ratio: 16 / 9;
}
.label--hero .label__name {
  font-size: clamp(1.8rem, 3vw, 2.6rem);
}
.label--hero .label__price {
  font-size: clamp(2rem, 3.4vw, 3rem);
}
.label--hero .label__desc {
  -webkit-line-clamp: 4;
  font-size: 1rem;
}
.label--hero {
  --pink: 12px;
}

.snap {
  animation: snap 0.55s var(--ease-out);
}
@keyframes snap {
  0% { transform: scale(1); }
  30% { transform: scale(0.96) rotate(-1.2deg); }
  100% { transform: scale(1) rotate(0); }
}
</style>
