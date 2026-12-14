<script setup>
import { useI18n } from 'vue-i18n'
import { RouterLink, RouterView, useRouter } from 'vue-router'
import { auth, logout } from '../../store/auth.js'
import AppIcon from '../../components/AppIcon.vue'
import './admin.css'

const { locale, t } = useI18n()
const router = useRouter()
const links = ['admin', 'admin-orders', 'admin-reservations', 'admin-dishes', 'admin-categories', 'admin-customers', 'admin-content', 'admin-methods']
const keys = { admin: 'dashboard', 'admin-orders': 'orders', 'admin-reservations': 'reservations', 'admin-dishes': 'dishes', 'admin-categories': 'categories', 'admin-customers': 'customers', 'admin-content': 'content', 'admin-methods': 'methods' }

async function signOut() {
  await logout()
  router.push({ name: 'home', params: { locale: locale.value } })
}
</script>

<template>
  <div class="admin">
    <aside class="side">
      <RouterLink class="side__logo" :to="{ name: 'admin', params: { locale } }">{{ t('brand.name') }}</RouterLink>
      <p class="side__sub">{{ t('admin.title') }}</p>
      <nav :aria-label="t('admin.title')">
        <RouterLink
          v-for="name in links"
          :key="name"
          :to="{ name, params: { locale } }"
          :class="{ exact: name === 'admin' }"
        >{{ t(`admin.nav.${keys[name]}`) }}</RouterLink>
      </nav>
      <div class="side__foot">
        <span>{{ auth.user?.email }}</span>
        <RouterLink :to="{ name: 'home', params: { locale } }">{{ t('admin.toSite') }}</RouterLink>
        <button type="button" @click="signOut"><AppIcon name="logout" :size="16" />{{ t('account.logout') }}</button>
      </div>
    </aside>
    <main class="main paper">
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
.admin {
  display: grid;
  grid-template-columns: 240px 1fr;
  min-height: 100dvh;
}
.side {
  position: sticky;
  top: 0;
  height: 100dvh;
  display: flex;
  flex-direction: column;
  gap: var(--s2);
  padding: var(--s5) var(--s4);
  border-right: 1px solid var(--gold);
  overflow-y: auto;
}
.side__logo {
  font-family: var(--display);
  font-size: 1.8rem;
  color: var(--gold);
  text-transform: uppercase;
  text-decoration: none;
  letter-spacing: 0.08em;
}
.side__sub {
  font-size: 0.75rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  margin-bottom: var(--s4);
}
nav {
  display: grid;
  gap: 2px;
}
nav a {
  padding: var(--s2) var(--s3);
  border-radius: 6px;
  text-decoration: none;
  font-weight: 500;
}
nav a:hover {
  background: rgb(233 185 73 / 0.12);
}
nav a.router-link-active:not(.exact),
nav a.exact.router-link-exact-active {
  background: var(--gold);
  color: var(--ink);
}
.side__foot {
  margin-top: auto;
  display: grid;
  gap: var(--s2);
  font-size: 0.85rem;
  word-break: break-all;
}
.side__foot a,
.side__foot button {
  display: inline-flex;
  align-items: center;
  gap: var(--s2);
  border: 0;
  background: none;
  padding: var(--s1) 0;
  cursor: pointer;
  color: var(--gold);
  font-weight: 600;
  text-align: left;
}
.main {
  padding: clamp(1.25rem, 3vw, 2.5rem);
  min-width: 0;
}
@media (max-width: 860px) {
  .admin {
    grid-template-columns: 1fr;
  }
  .side {
    position: static;
    height: auto;
  }
  nav {
    grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  }
}
</style>
