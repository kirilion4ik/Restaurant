<script setup>
import { ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink } from 'vue-router'
import { toCents } from '../api.js'
import { money, tr } from '../i18n.js'
import { cart, subtotalCents, setQuantity, removeFromCart, refreshCart } from '../store/cart.js'
import PageHead from '../components/PageHead.vue'
import QtyStepper from '../components/QtyStepper.vue'
import LindenSeal from '../components/LindenSeal.vue'
import AppIcon from '../components/AppIcon.vue'

const { locale, t } = useI18n()
const removed = ref([])

onMounted(async () => {
  try {
    removed.value = await refreshCart()
  } catch {
    // keep the stored cart; prices are rechecked by the server at checkout
  }
})
</script>

<template>
  <PageHead :title="t('cart.title')" />
  <div class="page">
    <p v-if="removed.length" class="notice notice--gold" role="status">
      {{ t('cart.removedNotice', { names: removed.map((i) => tr(i.name, locale)).join(', ') }) }}
    </p>

    <div v-if="!cart.items.length" class="empty">
      <LindenSeal class="empty__seal" />
      <p>{{ t('cart.empty') }}</p>
      <RouterLink class="plate" :to="{ name: 'menu', params: { locale } }">{{ t('nav.menu') }}</RouterLink>
    </div>

    <div v-else class="layout">
      <div class="paper sheet">
        <table>
          <thead>
            <tr>
              <th scope="col">{{ t('cart.dish') }}</th>
              <th scope="col">{{ t('cart.price') }}</th>
              <th scope="col">{{ t('dish.quantity') }}</th>
              <th scope="col">{{ t('cart.sum') }}</th>
              <th scope="col"><span class="visually-hidden">{{ t('common.delete') }}</span></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in cart.items" :key="item.id">
              <th scope="row">
                <RouterLink :to="{ name: 'dish', params: { locale, slug: item.slug } }">{{ tr(item.name, locale) }}</RouterLink>
              </th>
              <td class="num" :data-label="t('cart.price')">{{ money(toCents(item.price), locale) }}</td>
              <td>
                <QtyStepper :model-value="item.quantity" :label="tr(item.name, locale)" @update:model-value="(q) => setQuantity(item.id, q)" />
              </td>
              <td class="num strong" :data-label="t('cart.sum')">{{ money(toCents(item.price) * item.quantity, locale) }}</td>
              <td>
                <button class="icon-btn" type="button" :aria-label="t('cart.remove', { name: tr(item.name, locale) })" @click="removeFromCart(item.id)">
                  <AppIcon name="trash" :size="18" />
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <aside class="paper summary">
        <div class="stripes" aria-hidden="true" />
        <div class="summary__body">
          <p class="summary__row"><span>{{ t('cart.subtotal') }}</span><strong class="num">{{ money(subtotalCents, locale) }}</strong></p>
          <p class="summary__note">{{ t('cart.deliveryNote') }}</p>
          <RouterLink class="plate" :to="{ name: 'checkout', params: { locale } }">{{ t('cart.checkout') }}</RouterLink>
          <RouterLink class="plate plate--outline" :to="{ name: 'menu', params: { locale } }">{{ t('cart.continue') }}</RouterLink>
        </div>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.notice--gold {
  color: var(--gold);
  margin-bottom: var(--s5);
}
.empty {
  display: grid;
  justify-items: center;
  gap: var(--s5);
  padding-block: var(--s7);
  text-align: center;
  font-size: 1.1rem;
}
.empty__seal {
  width: 140px;
  color: var(--gold);
}
.layout {
  display: grid;
  grid-template-columns: 1fr 340px;
  gap: var(--s6);
  align-items: start;
}
.sheet {
  padding: var(--s5);
  overflow-x: auto;
}
table {
  width: 100%;
  border-collapse: collapse;
}
th,
td {
  padding: var(--s3) var(--s2);
  text-align: left;
  border-bottom: 1px dashed rgb(22 40 92 / 0.4);
  vertical-align: middle;
}
thead th {
  font-size: 0.75rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--ultra);
  border-bottom: 2px solid var(--ultra);
}
tbody th a {
  font-weight: 600;
  text-decoration: none;
}
tbody th a:hover {
  text-decoration: underline;
}
.strong {
  font-weight: 600;
}
.icon-btn {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border: 0;
  border-radius: 8px;
  background: none;
  color: var(--ultra);
  cursor: pointer;
}
.icon-btn:hover {
  background: rgb(22 40 92 / 0.08);
}
.summary {
  position: sticky;
  top: 88px;
  box-shadow: var(--shadow-lift);
}
.summary__body {
  display: grid;
  gap: var(--s3);
  padding: var(--s5);
}
.summary__row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  font-weight: 600;
}
.summary__row strong {
  font-family: var(--display);
  font-weight: 400;
  font-size: 2rem;
  color: var(--ultra);
}
.summary__note {
  font-size: 0.9rem;
  color: var(--ultra);
  margin-bottom: var(--s2);
}
@media (max-width: 860px) {
  .layout {
    grid-template-columns: 1fr;
  }
  thead {
    display: none;
  }
  tbody tr {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: var(--s2);
    padding-block: var(--s3);
    border-bottom: 1px dashed rgb(22 40 92 / 0.4);
  }
  tbody th,
  tbody td {
    border: 0;
    padding: 0;
  }
  tbody th {
    grid-column: 1 / -1;
  }
}
</style>
