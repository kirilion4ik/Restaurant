<script setup>
import { useI18n } from 'vue-i18n'
import { RouterLink } from 'vue-router'
import PageHead from '../components/PageHead.vue'

const { locale, t, tm, rt } = useI18n()
</script>

<template>
  <PageHead :title="t('faq.title')" />
  <div class="page wrap">
    <div v-rise class="paper list">
      <details v-for="(item, i) in tm('faq.items')" :key="i">
        <summary>{{ rt(item.q) }}</summary>
        <p>{{ rt(item.a) }}</p>
      </details>
    </div>
    <p class="more">
      <RouterLink :to="{ name: 'delivery', params: { locale } }">{{ t('nav.delivery') }}</RouterLink>
      <RouterLink :to="{ name: 'contacts', params: { locale } }">{{ t('nav.contacts') }}</RouterLink>
    </p>
  </div>
</template>

<style scoped>
.wrap {
  max-width: 860px;
}
.list {
  padding: var(--s3) var(--s6);
  box-shadow: var(--shadow-lift);
}
details {
  border-bottom: 1px dashed rgb(17 67 42 / 0.45);
}
details:last-child {
  border-bottom: 0;
}
summary {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: var(--s4);
  padding-block: var(--s4);
  font-family: var(--display);
  font-size: 1.35rem;
  color: var(--glaze);
  cursor: pointer;
  list-style: none;
}
summary::-webkit-details-marker {
  display: none;
}
summary::after {
  content: '';
  flex: none;
  width: 12px;
  height: 12px;
  border-right: 2px solid var(--glaze);
  border-bottom: 2px solid var(--glaze);
  transform: rotate(45deg);
  transition: transform 0.3s var(--ease-out);
}
details[open] summary::after {
  transform: rotate(-135deg);
}
details p {
  padding-bottom: var(--s4);
  max-width: 65ch;
}
.more {
  display: flex;
  gap: var(--s5);
  margin-top: var(--s5);
}
.more a {
  color: var(--ochre);
  font-weight: 600;
}
</style>
