<script setup>
import { useI18n } from 'vue-i18n'
import PageHead from '../components/PageHead.vue'

defineProps({ page: { type: String, required: true } })
const { t, tm, rt } = useI18n()
</script>

<template>
  <PageHead :title="t(`pages.${page}.title`)" />
  <div class="page wrap">
    <article class="paper doc">
      <p v-if="page !== 'delivery'" class="template">{{ t('pages.templateNote') }}</p>
      <section v-for="(s, i) in tm(`pages.${page}.sections`)" :key="i">
        <h2>{{ rt(s.h) }}</h2>
        <p>{{ rt(s.p) }}</p>
      </section>
    </article>
  </div>
</template>

<style scoped>
.wrap {
  max-width: 860px;
}
.doc {
  padding: clamp(1.5rem, 5vw, 3.5rem);
  display: grid;
  gap: var(--s6);
  box-shadow: var(--shadow-lift);
}
.template {
  padding: var(--s3) var(--s4);
  border: 1px dashed var(--ultra);
  color: var(--ultra);
  font-size: 0.9rem;
}
h2 {
  font-size: 1.6rem;
  text-transform: uppercase;
  color: var(--ultra);
  margin-bottom: var(--s2);
}
p {
  max-width: 68ch;
}
</style>
