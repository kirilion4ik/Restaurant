
<script setup>
import { useI18n } from 'vue-i18n'
import { RouterLink } from 'vue-router'
import { onMounted, onUnmounted, ref } from 'vue'
import { tr } from '../i18n.js'
import { gsap, calm, setMotion } from '../motion/index.js'
import { site } from '../store/settings.js'
import AppIcon from './AppIcon.vue'

const { locale, t } = useI18n()
const root = ref(null)
let ctx
onMounted(() => {
  if (calm()) return
  ctx = gsap.context(() => {
    gsap.from('.footer__wordmark span', {
      yPercent: 105, ease: 'none', stagger: 0.06,
      scrollTrigger: { trigger: '.footer__wordmark', start: 'top bottom', end: 'bottom 75%', scrub: 0.6 }
    })
  }, root.value)
})
onUnmounted(() => ctx?.revert())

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
  <footer ref="root" class="footer">
    <p class="footer__wordmark" aria-hidden="true"><span v-for="(c, i) in t('brand.name')" :key="c + i">{{ c }}</span></p>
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
    <div class="footer__legal page">
      <span>© {{ new Date().getFullYear() }} {{ t('brand.name') }}</span>
      <button type="button" @click="setMotion(calm())">{{ calm() ? t('motion.on') : t('motion.off') }}</button>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  margin-top: var(--s9);
  padding-top: var(--s7);
  background: var(--umber);
  color: var(--engobe);
  overflow: hidden;
}
.footer__wordmark {
  display: flex;
  justify-content: center;
  overflow: hidden;
  font-family: var(--display);
  font-size: min(13.2vw, 15rem);
  line-height: 1.12;
  color: var(--ochre);
  user-select: none;
}
.footer__grid {
  display: grid;
  grid-template-columns: 1.3fr 1.5fr 1fr 1fr;
  gap: var(--s6);
  padding-block: var(--s7) var(--s6);
}
.footer__name {
  font-family: var(--display);
  font-size: 1.6rem;
  line-height: 1.1;
  margin-bottom: var(--s2);
}
.footer__demo {
  margin-top: var(--s4);
  color: var(--ochre);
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
  color: var(--ochre);
  flex: none;
}
nav {
  display: grid;
  gap: var(--s1);
  align-content: start;
}
nav a {
  width: fit-content;
  padding-block: 0.2rem;
  text-decoration: none;
  transition: translate 0.35s var(--ease-out), color 0.2s;
}
nav a:hover,
.footer__contacts a:hover {
  color: var(--ochre);
}
nav a:hover {
  translate: 6px;
}
.footer__title {
  margin-bottom: var(--s2);
  font-size: 1.1rem;
  color: var(--ochre);
}
.footer__legal button {
  min-height: 44px;
  padding: 0;
  border: 0;
  background: none;
  text-decoration: underline;
  text-underline-offset: 0.25em;
  cursor: pointer;
}
.footer__legal button:hover {
  color: var(--ochre);
}
.footer__legal {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--s2) var(--s5);
  padding-block: var(--s4) var(--s6);
  font-size: 0.9rem;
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
