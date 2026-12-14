<script setup>
import { useI18n } from 'vue-i18n'
import { RouterLink, useRoute } from 'vue-router'
import { toCents } from '../api.js'
import { money } from '../i18n.js'
import { auth } from '../store/auth.js'
import DecoCorners from '../components/DecoCorners.vue'
import LindenSeal from '../components/LindenSeal.vue'

const { locale, t } = useI18n()
const route = useRoute()
const id = Number.parseInt(route.query.id, 10)
const total = /^\d+(\.\d{1,2})?$/.test(route.query.total || '') ? route.query.total : null
</script>

<template>
  <section class="page done rule-frame" aria-labelledby="done-title">
    <DecoCorners />
    <LindenSeal class="done__seal" />
    <h1 id="done-title">{{ t('orderConfirmed.title') }}</h1>
    <p>{{ t('orderConfirmed.text') }}</p>
    <dl v-if="id">
      <div><dt>{{ t('orderConfirmed.number') }}</dt><dd class="num">{{ String(id).padStart(6, '0') }}</dd></div>
      <div v-if="total"><dt>{{ t('orderConfirmed.total') }}</dt><dd class="num">{{ money(toCents(total), locale) }}</dd></div>
    </dl>
    <div class="actions">
      <RouterLink class="plate plate--gold" :to="{ name: 'menu', params: { locale } }">{{ t('orderConfirmed.toMenu') }}</RouterLink>
      <RouterLink v-if="auth.user" class="plate plate--outline" :to="{ name: 'orders', params: { locale } }">{{ t('orderConfirmed.toAccount') }}</RouterLink>
    </div>
  </section>
</template>

<style scoped>
.done {
  position: relative;
  margin-top: var(--s7);
  padding: clamp(3rem, 7vw, 5rem) var(--s5);
  display: grid;
  justify-items: center;
  gap: var(--s5);
  text-align: center;
}
.done__seal {
  width: 120px;
  color: var(--gold);
}
h1 {
  font-size: clamp(2.2rem, 5vw, 3.6rem);
  color: var(--gold);
  text-transform: uppercase;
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
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--gold);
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
