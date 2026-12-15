<script setup>
import { useI18n } from 'vue-i18n'
import { RouterLink, useRoute } from 'vue-router'
import { toCents } from '../api.js'
import { money } from '../i18n.js'
import { auth } from '../store/auth.js'
import PlateArt from '../plate/PlateArt.vue'

const { locale, t } = useI18n()
const route = useRoute()
const id = Number.parseInt(route.query.id, 10)
const total = /^\d+(\.\d{1,2})?$/.test(route.query.total || '') ? route.query.total : null
</script>

<template>
  <section class="page done" aria-labelledby="done-title">
    <PlateArt class="done__seal" :dish="{ id: 4, slug: 'borshch-z-pampushkamy' }" />
    <h1 id="done-title" :key="locale" v-letters>{{ t('orderConfirmed.title') }}</h1>
    <p>{{ t('orderConfirmed.text') }}</p>
    <dl v-if="id">
      <div><dt>{{ t('orderConfirmed.number') }}</dt><dd class="num">{{ String(id).padStart(6, '0') }}</dd></div>
      <div v-if="total"><dt>{{ t('orderConfirmed.total') }}</dt><dd class="num">{{ money(toCents(total), locale) }}</dd></div>
    </dl>
    <div class="actions">
      <RouterLink class="btn" :to="{ name: 'menu', params: { locale } }">{{ t('orderConfirmed.toMenu') }}</RouterLink>
      <RouterLink v-if="auth.user" class="btn btn--outline" :to="{ name: 'orders', params: { locale } }">{{ t('orderConfirmed.toAccount') }}</RouterLink>
    </div>
  </section>
</template>

<style scoped>
.done {
  position: relative;
  padding: calc(var(--bar) + var(--s7)) 0 0;
  display: grid;
  justify-items: center;
  gap: var(--s5);
  text-align: center;
}
.done__seal {
  width: min(260px, 60vw);
  animation: serve 1.4s var(--ease-out);
}
@keyframes serve {
  from { transform: translateY(60vh) rotate(-300deg); }
}
h1 {
  font-size: clamp(2.2rem, 5vw, 3.6rem);
  color: var(--ochre);
}
p {
  max-width: 50ch;
  font-size: 1.1rem;
}
dl {
  display: flex;
  gap: var(--s7);
  margin: 0;
}
dt {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--ochre);
}
dd {
  margin: var(--s1) 0 0;
  font-family: var(--display);
  font-size: 2rem;
}
.actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--s3);
}
</style>
