
<script setup>
import { watch, ref, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink, useRoute } from 'vue-router'
import { toCents } from '../api.js'
import { money, tr } from '../i18n.js'
import { cart, subtotalCents, setQuantity, removeFromCart } from '../store/cart.js'
import AppIcon from './AppIcon.vue'
import PlateArt from '../plate/PlateArt.vue'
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

      <p v-if="!cart.items.length" class="drawer__empty">{{ t('cart.empty') }}</p>
      <ul v-else class="drawer__list">
        <li v-for="item in cart.items" :key="item.id" :class="{ fresh: item.id === cart.lastAdded }">
          <PlateArt class="drawer__plate" :dish="{ ...item, images: item.image ? [{ url: item.image }] : [] }" />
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
        <RouterLink class="btn" :to="{ name: 'checkout', params: { locale } }">{{ t('cart.checkout') }}</RouterLink>
        <RouterLink class="btn btn--outline" :to="{ name: 'cart', params: { locale } }">{{ t('cart.open') }}</RouterLink>
      </div>
    </aside>
  </div>
</template>

<style scoped>
.drawer {
  position: fixed;
  inset: 0;
  z-index: 50;
  pointer-events: none;
}
.drawer.open {
  pointer-events: auto;
}
.drawer__scrim {
  position: absolute;
  inset: 0;
  background: rgb(12 30 18 / 0.55);
  opacity: 0;
  transition: opacity 0.35s var(--ease-out);
}
.open .drawer__scrim {
  opacity: 1;
}
/* The cart button opens up into the full order sheet. */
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
  border-radius: 0;
  clip-path: circle(0 at calc(100% - 90px) 46px);
  visibility: hidden;
  transition: clip-path 0.8s var(--ease-out), visibility 0s 0.8s;
}
.open .drawer__panel {
  clip-path: circle(160vmax at calc(100% - 90px) 46px);
  visibility: visible;
  transition: clip-path 0.8s var(--ease-out);
}
.drawer__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--s4) var(--s5);
}
.drawer__head h2 {
  font-size: 1.8rem;
  color: var(--glaze);
}
.drawer__close,
.drawer__remove {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border: 0;
  background: none;
  border-radius: 50%;
  cursor: pointer;
  color: var(--glaze);
}
.drawer__close:hover,
.drawer__remove:hover {
  background: rgb(17 67 42 / 0.08);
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
  grid-template-columns: 56px 1fr auto auto;
  align-items: center;
  gap: var(--s3);
  padding-block: var(--s4);
  border-bottom: 1px solid rgb(17 67 42 / 0.4);
}
.drawer__list li.fresh {
  animation: fresh 1.2s var(--ease-out);
}
@keyframes fresh {
  from { background: rgb(242 177 52 / 0.35); }
}
.drawer__plate {
  font-size: 0.3rem;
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
  color: var(--glaze);
}
.drawer__foot {
  display: grid;
  gap: var(--s3);
  padding: var(--s5);
  border-top: 2px solid var(--glaze);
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
  font-size: 1.6rem;
  color: var(--glaze);
}
</style>
