
<script setup>
import { useI18n } from 'vue-i18n'
import { RouterLink } from 'vue-router'
import { tr } from '../i18n.js'
import { site } from '../store/settings.js'
import AppIcon from './AppIcon.vue'

const { locale, t } = useI18n()
const info = [
  ['faq', 'nav.faq'],
  ['delivery', 'nav.delivery'],
  ['returns', 'nav.returns'],
  ['privacy', 'nav.privacy'],
  ['terms', 'nav.terms']
]
const shop = [
  ['menu', 'nav.menu'],
  ['reserve', 'nav.reserve'],
  ['about', 'nav.about'],
  ['contacts', 'nav.contacts'],
  ['account', 'nav.account']
]
</script>

<template>
  <footer class="footer">
    <div class="stripes" aria-hidden="true" />
    <div class="footer__grid page">
      <div class="footer__brand">
        <p class="footer__name">{{ t('brand.name') }}</p>
        <p>{{ t('brand.tagline') }}</p>
        <p v-if="site.contacts?.demo" class="footer__demo">{{ t('brand.demoNotice') }}</p>
      </div>
      <address v-if="site.contacts" class="footer__contacts">
        <span><AppIcon name="pin" :size="18" />{{ site.contacts.address }}</span>
        <a :href="`tel:${site.contacts.phone.replace(/\s/g, '')}`"><AppIcon name="phone" :size="18" />{{ site.contacts.phone }}</a>
        <a :href="`mailto:${site.contacts.email}`"><AppIcon name="mail" :size="18" />{{ site.contacts.email }}</a>
        <span><AppIcon name="clock" :size="18" />{{ tr(site.contacts.hours, locale) }}</span>
      </address>
      <nav :aria-label="t('footer.restaurant')">
        <h2 class="footer__title">{{ t('footer.restaurant') }}</h2>
        <RouterLink v-for="[name, key] in shop" :key="name" :to="{ name, params: { locale } }">{{ t(key) }}</RouterLink>
      </nav>
      <nav :aria-label="t('footer.info')">
        <h2 class="footer__title">{{ t('footer.info') }}</h2>
        <RouterLink v-for="[name, key] in info" :key="name" :to="{ name, params: { locale } }">{{ t(key) }}</RouterLink>
      </nav>
    </div>
    <p class="footer__legal page">© {{ new Date().getFullYear() }} {{ t('brand.name') }}</p>
  </footer>
</template>

<style scoped>
.footer {
  margin-top: var(--s9);
  border-top: 1px solid var(--gold);
}
.footer__grid {
  display: grid;
  grid-template-columns: 1.4fr 1.4fr 1fr 1fr;
  gap: var(--s6);
  padding-block: var(--s7) var(--s6);
}
.footer__name {
  font-family: var(--display);
  font-size: 2.4rem;
  color: var(--gold);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  line-height: 1;
  margin-bottom: var(--s2);
}
.footer__demo {
  margin-top: var(--s4);
  font-size: 0.85rem;
  color: var(--gold);
}
.footer__contacts {
  display: grid;
  gap: var(--s3);
  font-style: normal;
  align-content: start;
}
.footer__contacts > * {
  display: inline-flex;
  gap: var(--s2);
  align-items: center;
  text-decoration: none;
}
.footer__contacts svg {
  color: var(--gold);
  flex: none;
}
.footer__contacts a:hover {
  color: var(--gold);
}
nav {
  display: grid;
  gap: var(--s2);
  align-content: start;
}
nav a {
  text-decoration: none;
  width: fit-content;
}
nav a:hover {
  color: var(--gold);
  text-decoration: underline;
}
.footer__title {
  font-size: 1.1rem;
  text-transform: uppercase;
  color: var(--gold);
  margin-bottom: var(--s2);
}
.footer__legal {
  padding-block: var(--s4) var(--s6);
  font-size: 0.85rem;
  border-top: 1px solid rgb(233 185 73 / 0.3);
}
@media (max-width: 860px) {
  .footer__grid {
    grid-template-columns: 1fr 1fr;
  }
}
@media (max-width: 520px) {
  .footer__grid {
    grid-template-columns: 1fr;
  }
}
</style>
