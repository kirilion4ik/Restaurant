
<script setup>
import { watch, ref, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink, useRoute } from 'vue-router'
import { toCents } from '../api.js'
import { money, tr } from '../i18n.js'
import { cart, subtotalCents, setQuantity, removeFromCart } from '../store/cart.js'
import AppIcon from './AppIcon.vue'
import QtyStepper from './QtyStepper.vue'

const { locale, t } = useI18n()
const route = useRoute()
const panel = ref(null)

watch(() => route.fullPath, () => (cart.open = false))
watch(() => cart.open, async (open) => {
  if (open) {
    await nextTick()
    panel.value?.focus()
  }
})
</script>

<template>
  <div class="drawer" :class="{ open: cart.open }" @keydown.esc="cart.open = false">
    <div class="drawer__scrim" @click="cart.open = false" />
    <aside
      id="cart-drawer"
      ref="panel"
      class="drawer__panel paper"
      tabindex="-1"
      :aria-label="t('cart.title')"
      :aria-hidden="!cart.open"
      :inert="!cart.open"
    >
      <div class="drawer__head">
        <h2>{{ t('cart.title') }}</h2>
        <button class="drawer__close" type="button" :aria-label="t('common.close')" @click="cart.open = false">
          <AppIcon name="close" />
        </button>
      </div>
      <div class="stripes" aria-hidden="true" />

      <p v-if="!cart.items.length" class="drawer__empty">{{ t('cart.empty') }}</p>
      <ul v-else class="drawer__list">
        <li v-for="item in cart.items" :key="item.id" :class="{ fresh: item.id === cart.lastAdded }">
          <div>
            <RouterLink class="drawer__name" :to="{ name: 'dish', params: { locale, slug: item.slug } }">{{ tr(item.name, locale) }}</RouterLink>
            <span class="num drawer__unit">{{ money(toCents(item.price), locale) }}</span>
          </div>
          <QtyStepper :model-value="item.quantity" :label="tr(item.name, locale)" @update:model-value="(q) => setQuantity(item.id, q)" />
          <button class="drawer__remove" type="button" :aria-label="t('cart.remove', { name: tr(item.name, locale) })" @click="removeFromCart(item.id)">
            <AppIcon name="trash" :size="18" />
          </button>
        </li>
      </ul>

      <div v-if="cart.items.length" class="drawer__foot">
        <p class="drawer__total">
          <span>{{ t('cart.subtotal') }}</span>
          <strong class="num">{{ money(subtotalCents, locale) }}</strong>
        </p>
        <RouterLink class="plate" :to="{ name: 'checkout', params: { locale } }">{{ t('cart.checkout') }}</RouterLink>
        <RouterLink class="plate plate--outline" :to="{ name: 'cart', params: { locale } }">{{ t('cart.open') }}</RouterLink>
      </div>
    </aside>
  </div>
</template>

<style scoped>
.drawer {
  position: fixed;
  inset: 0;
  z-index: 40;
  pointer-events: none;
}
.drawer.open {
  pointer-events: auto;
}
.drawer__scrim {
  position: absolute;
  inset: 0;
  background: rgb(10 14 30 / 0.55);
  opacity: 0;
  transition: opacity 0.35s var(--ease-out);
}
.open .drawer__scrim {
  opacity: 1;
}
/* The compact cart plate unfolds into the full order sheet. */
.drawer__panel {
  position: absolute;
  top: 0;
  right: 0;
  width: min(440px, 100%);
  height: 100%;
  display: flex;
  flex-direction: column;
  outline: none;
  box-shadow: var(--shadow-lift);
  clip-path: inset(0 0 calc(100% - 68px) calc(100% - 120px) round var(--radius));
  visibility: hidden;
  transition: clip-path 0.55s var(--ease-out), visibility 0s 0.55s;
}
.open .drawer__panel {
  clip-path: inset(0 0 0 0 round 0);
  visibility: visible;
  transition: clip-path 0.55s var(--ease-out);
}
.drawer__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--s4) var(--s5);
}
.drawer__head h2 {
  font-size: 1.8rem;
  text-transform: uppercase;
  color: var(--ultra);
}
.drawer__close,
.drawer__remove {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border: 0;
  background: none;
  border-radius: 8px;
  cursor: pointer;
  color: var(--ultra);
}
.drawer__close:hover,
.drawer__remove:hover {
  background: rgb(22 40 92 / 0.08);
}
.drawer__empty {
  padding: var(--s6) var(--s5);
}
.drawer__list {
  list-style: none;
  margin: 0;
  padding: var(--s2) var(--s5);
  overflow-y: auto;
  flex: 1;
}
.drawer__list li {
  display: grid;
  grid-template-columns: 1fr auto auto;
  align-items: center;
  gap: var(--s3);
  padding-block: var(--s4);
  border-bottom: 1px dashed rgb(22 40 92 / 0.4);
}
.drawer__list li.fresh {
  animation: fresh 1.2s var(--ease-out);
}
@keyframes fresh {
  from { background: rgb(233 185 73 / 0.35); }
}
.drawer__name {
  display: block;
  font-weight: 600;
  text-decoration: none;
  line-height: 1.3;
}
.drawer__name:hover {
  text-decoration: underline;
}
.drawer__unit {
  font-size: 0.85rem;
  color: var(--ultra);
}
.drawer__foot {
  display: grid;
  gap: var(--s3);
  padding: var(--s5);
  border-top: 2px solid var(--ultra);
}
.drawer__total {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  font-weight: 600;
}
.drawer__total strong {
  font-family: var(--display);
  font-weight: 400;
  font-size: 1.8rem;
  color: var(--ultra);
}
</style>
