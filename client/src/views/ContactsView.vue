<script setup>
import { useI18n } from 'vue-i18n'
import { RouterLink } from 'vue-router'
import { tr } from '../i18n.js'
import { site, loadSite } from '../store/settings.js'
import PageHead from '../components/PageHead.vue'
import StateBlock from '../components/StateBlock.vue'
import AppIcon from '../components/AppIcon.vue'

const { locale, t } = useI18n()
</script>

<template>
  <PageHead :title="t('contacts.title')" />
  <div class="page">
    <StateBlock v-if="site.error" state="error" @retry="loadSite" />
    <StateBlock v-else-if="!site.contacts" state="loading" />
    <div v-else class="grid">
      <dl class="paper facts">
        <div>
          <dt><AppIcon name="pin" />{{ t('contacts.address') }}</dt>
          <dd>{{ site.contacts.address }}</dd>
        </div>
        <div>
          <dt><AppIcon name="clock" />{{ t('contacts.hours') }}</dt>
          <dd>{{ tr(site.contacts.hours, locale) }}</dd>
        </div>
        <div>
          <dt><AppIcon name="phone" />{{ t('contacts.phone') }}</dt>
          <dd><a :href="`tel:${site.contacts.phone.replace(/\s/g, '')}`">{{ site.contacts.phone }}</a></dd>
        </div>
        <div>
          <dt><AppIcon name="mail" />{{ t('contacts.email') }}</dt>
          <dd><a :href="`mailto:${site.contacts.email}`">{{ site.contacts.email }}</a></dd>
        </div>
      </dl>
      <div class="actions">
        <a class="plate" :href="`tel:${site.contacts.phone.replace(/\s/g, '')}`"><AppIcon name="phone" :size="18" />{{ t('contacts.call') }}</a>
        <a class="plate plate--outline" :href="`mailto:${site.contacts.email}`"><AppIcon name="mail" :size="18" />{{ t('contacts.write') }}</a>
        <a v-if="site.contacts.map_url" class="plate plate--outline" :href="site.contacts.map_url" target="_blank" rel="noopener noreferrer"><AppIcon name="pin" :size="18" />{{ t('contacts.map') }}</a>
        <RouterLink class="plate plate--outline" :to="{ name: 'reserve', params: { locale } }">{{ t('nav.reserve') }}</RouterLink>
      </div>
    </div>
  </div>
</template>

<style scoped>
.grid {
  display: grid;
  grid-template-columns: 1.6fr 1fr;
  gap: var(--s6);
  align-items: start;
}
.facts {
  margin: 0;
  padding: var(--s5) var(--s6);
  box-shadow: var(--shadow-lift);
}
.facts div {
  padding-block: var(--s4);
  border-bottom: 1px dashed rgb(22 40 92 / 0.45);
}
.facts div:last-child {
  border-bottom: 0;
}
dt {
  display: flex;
  align-items: center;
  gap: var(--s2);
  font-size: 0.8rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--ultra);
}
dd {
  margin: var(--s2) 0 0;
  font-family: var(--display);
  font-size: clamp(1.4rem, 3vw, 2rem);
  color: var(--ink);
}
dd a {
  text-decoration: none;
}
dd a:hover {
  text-decoration: underline;
}
.actions {
  display: grid;
  gap: var(--s3);
}
@media (max-width: 860px) {
  .grid {
    grid-template-columns: 1fr;
  }
}
</style>
