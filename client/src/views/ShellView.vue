<script setup>
import { computed, onMounted } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import SiteHeader from '../components/SiteHeader.vue'
import SiteFooter from '../components/SiteFooter.vue'
import CartDrawer from '../components/CartDrawer.vue'
import { loadSite } from '../store/settings.js'
import { auth } from '../store/auth.js'
import { mergeServerCart } from '../store/cart.js'

const route = useRoute()
const { t } = useI18n()
const isAdmin = computed(() => route.matched.some((r) => r.meta.admin))

onMounted(() => {
  loadSite()
  if (auth.user) mergeServerCart().catch(() => {})
})
</script>

<template>
  <RouterView v-if="isAdmin" />
  <template v-else>
    <a class="skip plate plate--gold plate--small" href="#main">{{ t('common.skip') }}</a>
    <SiteHeader />
    <main id="main" tabindex="-1">
      <RouterView />
    </main>
    <SiteFooter />
    <CartDrawer />
  </template>
</template>

<style scoped>
.skip {
  position: fixed;
  top: var(--s2);
  left: var(--s2);
  z-index: 50;
  transform: translateY(-200%);
}
.skip:focus {
  transform: none;
}
main {
  outline: none;
}
</style>
