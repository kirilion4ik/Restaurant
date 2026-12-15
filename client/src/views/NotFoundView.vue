<script setup>
import { useI18n } from 'vue-i18n'
import { RouterLink } from 'vue-router'
import PlateArt from '../plate/PlateArt.vue'

const { locale, t } = useI18n()
</script>

<template>
  <section class="page lost" aria-labelledby="lost-title">
    <p class="lost__code" aria-hidden="true">4<PlateArt class="lost__plate" :dish="{ id: 3, slug: '' }" />4</p>
    <h1 id="lost-title">{{ t('notFound.title') }}</h1>
    <p>{{ t('notFound.text') }}</p>
    <div class="actions">
      <RouterLink class="btn" :to="{ name: 'menu', params: { locale } }">{{ t('notFound.menu') }}</RouterLink>
      <RouterLink class="btn btn--outline" :to="{ name: 'home', params: { locale } }">{{ t('notFound.home') }}</RouterLink>
    </div>
  </section>
</template>

<style scoped>
.lost {
  position: relative;
  padding: calc(var(--bar) + var(--s7)) 0 0;
  display: grid;
  justify-items: center;
  gap: var(--s4);
  text-align: center;
}
.lost__code {
  font-family: var(--display);
  font-size: clamp(5rem, 18vw, 10rem);
  line-height: 1;
  display: flex;
  align-items: center;
  gap: 0.08em;
  color: var(--ochre);
}
h1 {
  font-size: clamp(1.8rem, 4vw, 2.8rem);
}
.lost__plate {
  width: 0.95em;
  font-size: inherit;
  box-shadow: none;
  animation: lost 14s linear infinite;
}
@keyframes lost {
  to { rotate: 360deg; }
}
.actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--s3);
  margin-top: var(--s4);
}
</style>
