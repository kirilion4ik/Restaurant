<script setup>
defineProps({ state: { type: String, required: true }, message: String })
defineEmits(['retry'])
</script>

<template>
  <div class="state" :class="`state--${state}`" :role="state === 'error' ? 'alert' : 'status'">
    <template v-if="state === 'loading'">
      <span class="state__wrapper" aria-hidden="true"><span /></span>
      <span>{{ message || $t('state.loading') }}</span>
    </template>
    <template v-else-if="state === 'error'">
      <p>{{ message || $t('state.error') }}</p>
      <button class="plate plate--small plate--gold" type="button" @click="$emit('retry')">{{ $t('state.retry') }}</button>
    </template>
    <template v-else>
      <p>{{ message || $t('state.empty') }}</p>
      <slot />
    </template>
  </div>
</template>

<style scoped>
.state {
  display: grid;
  justify-items: center;
  gap: var(--s4);
  padding: var(--s8) var(--s4);
  text-align: center;
  font-weight: 500;
}
.state__wrapper {
  width: 64px;
  height: 22px;
  border-radius: 4px;
  background: repeating-linear-gradient(90deg, var(--gold) 0 8px, transparent 8px 16px);
  overflow: hidden;
  position: relative;
  box-shadow: inset 0 0 0 1px var(--gold);
}
.state__wrapper span {
  position: absolute;
  inset: 0;
  background: var(--ultra);
  animation: unwrap 1.1s var(--ease-out) infinite;
}
@keyframes unwrap {
  from { transform: translateX(0); }
  to { transform: translateX(101%); }
}
</style>
