
<script setup>
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { LOCALES } from '../i18n.js'
import { auth } from '../store/auth.js'
import { cart, cartCount } from '../store/cart.js'
import AppIcon from './AppIcon.vue'
import { ScrollTrigger } from '../motion/index.js'

const LANG_LABEL = { uk: 'УКР', en: 'ENG' }

const { locale, t } = useI18n()
const route = useRoute()
const router = useRouter()
const menuOpen = ref(false)
const searchOpen = ref(false)
const query = ref('')
const bump = ref(false)

watch(() => route.fullPath, () => {
  menuOpen.value = false
  searchOpen.value = false
})
watch(cartCount, (n, old) => {
  if (n > old) {
    bump.value = false
    requestAnimationFrame(() => (bump.value = true))
  }
})

// Leaves on the way down, returns on the way up.
const hidden = ref(false)
let trigger
onMounted(() => {
  trigger = ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: (self) => (hidden.value = self.direction === 1 && self.scroll() > 400 && !menuOpen.value && !searchOpen.value)
  })
})
onUnmounted(() => trigger.kill())

const links = [
  ['menu', 'nav.menu'],
  ['reserve', 'nav.reserve'],
  ['about', 'nav.about'],
  ['contacts', 'nav.contacts']
]

function switchTo(l) {
  router.push({ ...route, params: { ...route.params, locale: l } })
}

function search() {
  if (!query.value.trim()) return
  router.push({ name: 'search', params: { locale: locale.value }, query: { q: query.value.trim() } })
}
</script>

<template>
  <header class="header" :class="{ 'header--hidden': hidden }" @focusin="hidden = false">
    <div class="header__bar page">
      <RouterLink class="header__logo" :to="{ name: 'home', params: { locale } }">
        <svg class="header__mark" viewBox="0 0 32 32" aria-hidden="true">
          <circle cx="16" cy="16" r="14.5" fill="var(--ochre)" stroke="var(--umber)" stroke-width="2" />
          <circle class="header__ring" cx="16" cy="16" r="11" fill="none" stroke="var(--copper)" stroke-width="2.5" stroke-dasharray="3.2 2.56" />
          <circle cx="16" cy="16" r="7.5" fill="var(--beet)" stroke="var(--umber)" stroke-width="2" />
        </svg>
        <span>{{ t('brand.name') }}</span>
      </RouterLink>

      <nav class="header__nav" :class="{ open: menuOpen }" :aria-label="t('nav.main')">
        <RouterLink v-for="[name, key] in links" :key="name" :to="{ name, params: { locale } }">{{ t(key) }}</RouterLink>
        <div class="header__langs" role="group" :aria-label="t('nav.language')">
          <button
            v-for="l in LOCALES"
            :key="l"
            type="button"
            :aria-pressed="l === locale"
            :lang="l"
            @click="switchTo(l)"
          >{{ LANG_LABEL[l] }}</button>
        </div>
      </nav>

      <div class="header__tools">
        <button class="tool" type="button" :aria-expanded="searchOpen" :aria-label="t('nav.search')" @click="searchOpen = !searchOpen">
          <AppIcon name="search" />
        </button>
        <RouterLink
          class="tool"
          :to="auth.user ? { name: auth.user.role === 'admin' ? 'admin' : 'account', params: { locale } } : { name: 'login', params: { locale } }"
          :aria-label="auth.user ? t('nav.account') : t('nav.login')"
        >
          <AppIcon name="user" />
        </RouterLink>
        <button
          data-cart-target
          class="btn btn--small header__cart"
          :class="{ bump }"
          type="button"
          :aria-expanded="cart.open"
          aria-controls="cart-drawer"
          @click="cart.open = !cart.open"
          @animationend="bump = false"
        >
          <AppIcon name="cart" :size="18" />
          <span class="num">{{ cartCount }}</span>
          <span class="visually-hidden">{{ t('cart.title') }}</span>
        </button>
        <button class="tool header__burger" type="button" :aria-expanded="menuOpen" :aria-label="t('nav.openMenu')" @click="menuOpen = !menuOpen">
          <AppIcon :name="menuOpen ? 'close' : 'menu'" />
        </button>
      </div>
    </div>

    <form v-if="searchOpen" class="header__search page" role="search" @submit.prevent="search">
      <label class="visually-hidden" for="site-search">{{ t('nav.search') }}</label>
      <input id="site-search" v-model="query" type="search" :placeholder="t('search.placeholder')" autofocus />
      <button class="btn btn--small btn--glaze" type="submit">{{ t('search.submit') }}</button>
    </form>
  </header>
</template>

<style scoped>
.header {
  position: fixed;
  inset: 0 0 auto;
  z-index: 30;
  padding-top: 14px;
  color: var(--umber);
  pointer-events: none;
  transition: transform 0.6s var(--ease-out);
}
.header--hidden {
  transform: translateY(-140%);
}
.header__bar,
.header__search {
  pointer-events: auto;
  background: var(--engobe);
  border-radius: 999px;
  box-shadow: var(--shadow);
}
.header__bar {
  display: flex;
  align-items: center;
  gap: var(--s4);
  height: 64px;
  padding-inline: var(--s3) var(--s2);
}
.header__logo {
  display: inline-flex;
  align-items: center;
  gap: var(--s3);
  font-family: var(--display);
  font-size: 1.25rem;
  text-decoration: none;
}
.header__mark {
  width: 42px;
  height: 42px;
}
.header__ring {
  transform-origin: center;
  transition: transform 0.9s var(--ease-out);
}
.header__logo:hover .header__ring {
  transform: rotate(180deg);
}
.header__nav {
  display: flex;
  align-items: center;
  gap: var(--s1);
  margin-left: auto;
}
.header__nav > a {
  padding: 0.7rem 1rem;
  border-radius: 999px;
  font-weight: 500;
  white-space: nowrap;
  text-decoration: none;
  transition: background-color 0.25s, color 0.25s;
}
.header__nav > a:hover {
  background: rgb(242 177 52 / 0.45);
}
.header__nav > a.router-link-active {
  background: var(--glaze);
  color: var(--engobe);
}
.header__langs {
  display: flex;
  margin-left: var(--s2);
}
.header__langs button {
  min-width: 44px;
  min-height: 44px;
  border: 0;
  border-radius: 999px;
  background: none;
  font-size: 0.85rem;
  font-weight: 600;
  color: rgb(43 23 16 / 0.72);
  cursor: pointer;
}
.header__langs button:hover {
  color: var(--umber);
}
.header__langs button[aria-pressed='true'] {
  color: var(--beet);
  text-decoration: underline;
  text-decoration-thickness: 2px;
  text-underline-offset: 5px;
}
.header__tools {
  display: flex;
  align-items: center;
}
.tool {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border: 0;
  border-radius: 50%;
  background: none;
  cursor: pointer;
}
.tool:hover {
  background: rgb(242 177 52 / 0.45);
}
.header__cart {
  --btn-bg: var(--beet);
  --btn-fg: var(--engobe);
  --btn-pour: var(--ochre);
  min-height: 48px;
  margin-left: var(--s2);
}
.header__burger {
  display: none;
}
.header__search {
  display: flex;
  gap: var(--s2);
  margin-top: var(--s2);
  padding: var(--s2);
  animation: drop 0.5s var(--ease-out);
}
@keyframes drop {
  from { transform: translateY(-20px); opacity: 0; }
}
.header__search input {
  flex: 1;
  min-width: 0;
  min-height: 44px;
  padding: 0 var(--s5);
  border: 0;
  border-radius: 999px;
  background: none;
  caret-color: var(--beet);
}
.header__search input::placeholder {
  color: rgb(43 23 16 / 0.72);
}
.header :focus-visible {
  outline-color: var(--beet);
}
.bump {
  animation: bump 0.5s var(--ease-out);
}
@keyframes bump {
  30% { transform: scale(1.14); }
}

@media (max-width: 1080px) {
  .header__burger {
    display: grid;
  }
  .header__tools {
    margin-left: auto;
  }
  .header__nav {
    pointer-events: auto;
    position: fixed;
    inset: 0;
    z-index: -1;
    flex-direction: column;
    align-items: flex-start;
    justify-content: center;
    gap: var(--s2);
    padding: 100px var(--s5) var(--s6);
    background: var(--ochre);
    clip-path: circle(0 at calc(100% - 46px) 46px);
    visibility: hidden;
    transition: clip-path 0.7s var(--ease-out), visibility 0s 0.7s;
  }
  .header__nav.open {
    clip-path: circle(150% at calc(100% - 46px) 46px);
    visibility: visible;
    transition: clip-path 0.7s var(--ease-out);
  }
  .header__nav > a {
    padding: var(--s2) var(--s4);
    font-family: var(--display);
    font-size: clamp(1.5rem, 7vw, 2.6rem);
    white-space: normal;
  }
  .header__langs {
    margin: var(--s4) 0 0 var(--s2);
  }
}
@media (max-width: 460px) {
  .header__logo span {
    display: none;
  }
}
</style>
