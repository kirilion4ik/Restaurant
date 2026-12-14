
<script setup>
import { ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { LOCALES } from '../i18n.js'
import { auth } from '../store/auth.js'
import { cart, cartCount } from '../store/cart.js'
import AppIcon from './AppIcon.vue'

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
  <header class="header">
    <div class="header__bar page">
      <RouterLink class="header__logo" :to="{ name: 'home', params: { locale } }">
        <span class="header__mark" aria-hidden="true">L</span>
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
          >{{ l.toUpperCase() }}</button>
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
          class="plate plate--small header__cart"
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
      <button class="plate plate--small plate--gold" type="submit">{{ t('search.submit') }}</button>
    </form>
  </header>
</template>

<style scoped>
.header {
  position: sticky;
  top: 0;
  z-index: 20;
  background: var(--ultra);
  border-bottom: 3px double var(--gold);
}
.header__bar {
  display: flex;
  align-items: center;
  gap: var(--s5);
  height: 68px;
}
.header__logo {
  display: inline-flex;
  align-items: center;
  gap: var(--s2);
  font-family: var(--display);
  font-size: 1.6rem;
  color: var(--gold);
  text-decoration: none;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}
.header__mark {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border: 1.5px solid var(--gold);
  outline: 1px solid var(--gold);
  outline-offset: 2px;
  font-size: 1.15rem;
}
.header__nav {
  display: flex;
  align-items: center;
  gap: var(--s2);
  margin-left: auto;
  align-self: stretch;
  align-items: end;
}
.header__nav > a {
  font-size: 0.85rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  text-decoration: none;
  padding: var(--s2) var(--s3);
  border: 1px solid var(--gold);
  border-bottom: 0;
  border-radius: 6px 6px 0 0;
  box-shadow: inset 0 0 0 2px var(--ultra), inset 0 0 0 3px var(--gold);
  transition: background-color 0.2s, color 0.2s;
}
.header__nav > a:hover {
  color: var(--gold);
}
.header__nav > a.router-link-active {
  background: var(--carmine);
  color: var(--paper);
}
.header__langs {
  display: flex;
  border: 1px solid rgb(233 185 73 / 0.6);
  border-radius: 6px;
}
.header__langs button {
  min-width: 40px;
  min-height: 34px;
  border: 0;
  background: none;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  cursor: pointer;
}
.header__langs button[aria-pressed='true'] {
  background: var(--gold);
  color: var(--ink);
}
.header__tools {
  display: flex;
  align-items: center;
  gap: var(--s1);
}
.tool {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border: 0;
  border-radius: 8px;
  background: none;
  cursor: pointer;
}
.tool:hover {
  color: var(--gold);
}
.header__cart {
  margin-left: var(--s2);
}
.header__burger {
  display: none;
}
.header__search {
  display: flex;
  gap: var(--s2);
  padding-block: 0 var(--s3);
}
.header__search input {
  flex: 1;
  min-height: 44px;
  padding: 0 var(--s4);
  border: 1px solid var(--gold);
  border-radius: 8px;
  background: rgb(244 238 226 / 0.08);
}
.header__search input::placeholder {
  color: rgb(244 238 226 / 0.72);
}
.bump {
  animation: bump 0.5s var(--ease-out);
}
@keyframes bump {
  30% { transform: scale(1.14); }
}

@media (max-width: 900px) {
  .header__burger {
    display: grid;
  }
  .header__nav {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    flex-direction: column;
    align-items: stretch;
    gap: 0;
    padding: var(--s3) var(--s5) var(--s5);
    background: var(--ultra);
    border-bottom: 1px solid var(--gold);
    clip-path: inset(0 0 100% 0);
    visibility: hidden;
    transition: clip-path 0.4s var(--ease-out), visibility 0s 0.4s;
  }
  .header__nav.open {
    clip-path: inset(0);
    visibility: visible;
    transition: clip-path 0.4s var(--ease-out);
  }
  .header__nav > a {
    padding-block: var(--s3);
    border-bottom: 1px solid rgb(233 185 73 / 0.25);
  }
  .header__langs {
    margin-top: var(--s4);
    align-self: flex-start;
  }
  .header__logo span:last-child {
    display: none;
  }
}
</style>
