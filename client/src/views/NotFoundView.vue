<script setup>
import { useI18n } from 'vue-i18n'
import { RouterLink } from 'vue-router'
import DecoCorners from '../components/DecoCorners.vue'

const { locale, t } = useI18n()
</script>

<template>
  <section class="page lost rule-frame" aria-labelledby="lost-title">
    <DecoCorners />
    <p class="lost__code num" aria-hidden="true">404</p>
    <h1 id="lost-title">{{ t('notFound.title') }}</h1>
    <p>{{ t('notFound.text') }}</p>
    <div class="actions">
      <RouterLink class="plate" :to="{ name: 'menu', params: { locale } }">{{ t('notFound.menu') }}</RouterLink>
      <RouterLink class="plate plate--outline" :to="{ name: 'home', params: { locale } }">{{ t('notFound.home') }}</RouterLink>
    </div>
  </section>
</template>

<style scoped>
.lost {
  position: relative;
  margin-top: var(--s7);
  padding: clamp(3rem, 8vw, 6rem) var(--s5);
  display: grid;
  justify-items: center;
  gap: var(--s4);
  text-align: center;
}
.lost__code {
  font-family: var(--display);
  font-size: clamp(5rem, 18vw, 10rem);
  line-height: 0.9;
  color: var(--gold);
}
h1 {
  font-size: clamp(1.8rem, 4vw, 2.8rem);
  text-transform: uppercase;
}
.actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--s3);
  margin-top: var(--s4);
}
</style>
