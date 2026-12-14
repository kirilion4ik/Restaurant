<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink } from 'vue-router'
import { tr } from '../i18n.js'
import { site } from '../store/settings.js'
import PageHead from '../components/PageHead.vue'
import LindenSeal from '../components/LindenSeal.vue'

const { locale, t } = useI18n()
const text = computed(() => tr(site.home?.about_text, locale.value))
</script>

<template>
  <PageHead :title="tr(site.home?.about_title, locale) || t('about.title')" />
  <div class="page about">
    <article class="paper sheet">
      <div class="stripes" aria-hidden="true" />
      <div class="sheet__body">
        <p v-for="(para, i) in text.split(/\n{2,}/)" :key="i">{{ para }}</p>
        <p v-if="site.contacts?.demo" class="demo">{{ t('about.demo') }}</p>
        <div class="actions">
          <RouterLink class="plate" :to="{ name: 'menu', params: { locale } }">{{ t('nav.menu') }}</RouterLink>
          <RouterLink class="plate plate--outline" :to="{ name: 'reserve', params: { locale } }">{{ t('nav.reserve') }}</RouterLink>
        </div>
      </div>
    </article>
    <LindenSeal class="seal" />
  </div>
</template>

<style scoped>
.about {
  display: grid;
  grid-template-columns: 1fr 260px;
  gap: var(--s7);
  align-items: start;
}
.sheet__body {
  padding: clamp(1.5rem, 5vw, 3.5rem);
  display: grid;
  gap: var(--s4);
  font-size: 1.1rem;
  max-width: 70ch;
}
.demo {
  font-size: 0.95rem;
  color: var(--ultra);
  border-top: 1px dashed var(--ultra);
  padding-top: var(--s3);
}
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--s3);
  margin-top: var(--s3);
}
.seal {
  color: var(--gold);
}
@media (max-width: 860px) {
  .about {
    grid-template-columns: 1fr;
  }
  .seal {
    display: none;
  }
}
</style>
