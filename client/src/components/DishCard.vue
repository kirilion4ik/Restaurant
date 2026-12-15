<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink } from 'vue-router'
import { toCents } from '../api.js'
import { money, tr } from '../i18n.js'
import { addToCart } from '../store/cart.js'
import { flyToCart } from '../motion/fly.js'
import PlateArt from '../plate/PlateArt.vue'
import AppIcon from './AppIcon.vue'

const props = defineProps({ dish: { type: Object, required: true } })
const { locale, t } = useI18n()
const plate = ref(null)

function add() {
  addToCart(props.dish)
  flyToCart(plate.value)
}
</script>

<template>
  <article v-rise class="card" :class="{ 'card--off': !dish.is_available }">
    <div ref="plate" class="card__plate"><PlateArt :dish="dish" /></div>
    <h3 class="card__name">
      <RouterLink :to="{ name: 'dish', params: { locale, slug: dish.slug } }">{{ tr(dish.name, locale) }}</RouterLink>
    </h3>
    <p class="card__desc">{{ tr(dish.description, locale) }}</p>
    <p class="card__meta">
      <span v-if="dish.weight_g" class="num">{{ t('dish.grams', { n: dish.weight_g }) }}</span>
      <span v-if="dish.is_vegetarian" class="card__veg"><AppIcon name="leaf" :size="16" />{{ t('dish.vegetarian') }}</span>
    </p>
    <div class="card__foot">
      <span class="card__price num">{{ money(toCents(dish.price), locale) }}</span>
      <button v-if="dish.is_available" class="btn btn--small" type="button" @click="add">
        <AppIcon name="plus" :size="16" />{{ t('dish.add') }}<span class="visually-hidden">: {{ tr(dish.name, locale) }}</span>
      </button>
      <span v-else class="card__none">{{ t('dish.unavailable') }}</span>
    </div>
  </article>
</template>

<style scoped>
.card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--s2);
}
.card__plate {
  width: 88%;
  margin: 0 auto var(--s5);
  transition: transform 0.8s var(--ease-out);
}
.card__plate :deep(.art__rim) {
  transition: transform 1.4s var(--ease-out);
}
.card__plate :deep(.art__food) {
  transition: transform 0.8s var(--ease-out);
}
@media (hover: hover) {
  .card:hover .card__plate {
    transform: translateY(-10px);
  }
  .card:hover :deep(.art__rim) {
    transform: rotate(72deg);
  }
  .card:hover :deep(.art__food) {
    transform: rotate(-10deg) scale(1.05);
  }
}
.card__name {
  font-size: 1.35rem;
  line-height: 1.15;
}
.card__name a {
  text-decoration: none;
}
.card__name a::after {
  content: '';
  position: absolute;
  inset: 0;
}
.card__desc {
  font-size: 0.97rem;
  color: rgb(255 250 236 / 0.86);
}
.card__meta {
  display: flex;
  flex-wrap: wrap;
  gap: var(--s2) var(--s4);
  font-size: 0.88rem;
  font-weight: 500;
  color: var(--ochre);
}
.card__veg {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}
.card__foot {
  margin-top: auto;
  padding-top: var(--s3);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--s3);
}
.card__foot .btn {
  position: relative;
  z-index: 1;
}
.card__price {
  font-family: var(--display);
  font-size: 1.6rem;
}
.card__none {
  font-weight: 600;
  font-size: 0.9rem;
}
.card--off .card__plate {
  filter: grayscale(1);
  opacity: 0.55;
}
</style>
