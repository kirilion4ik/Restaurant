<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink } from 'vue-router'
import { tr } from '../i18n.js'
import { site } from '../store/settings.js'
import PageHead from '../components/PageHead.vue'
import PlateArt from '../plate/PlateArt.vue'

const { locale, t } = useI18n()
const text = computed(() => tr(site.home?.about_text, locale.value))
</script>

<template>
  <PageHead :title="tr(site.home?.about_title, locale) || t('about.title')" />
  <div class="page about">
    <article v-rise class="paper sheet">
      <div class="sheet__body">
        <p v-for="(para, i) in text.split(/\n{2,}/)" :key="i">{{ para }}</p>
        <p v-if="site.contacts?.demo" class="demo">{{ t('about.demo') }}</p>
        <div class="actions">
          <RouterLink class="btn" :to="{ name: 'menu', params: { locale } }">{{ t('nav.menu') }}</RouterLink>
          <RouterLink class="btn btn--outline" :to="{ name: 'reserve', params: { locale } }">{{ t('nav.reserve') }}</RouterLink>
        </div>
      </div>
    </article>
    <PlateArt class="seal" :dish="{ id: 4, slug: 'borshch-z-pampushkamy' }" />
  </div>
</template>

<style scoped>
.about {
  display: grid;
  grid-template-columns: 1.2fr minmax(260px, 1fr);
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
  color: var(--glaze);
  border-top: 1px dashed var(--glaze);
  padding-top: var(--s3);
}
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--s3);
  margin-top: var(--s3);
}
.seal {
  position: sticky;
  top: var(--bar);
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
