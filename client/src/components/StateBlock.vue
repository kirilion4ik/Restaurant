<script setup>
import PlateArt from '../plate/PlateArt.vue'

defineProps({ state: { type: String, required: true }, message: String })
defineEmits(['retry'])
</script>

<template>
  <div class="state" :role="state === 'error' ? 'alert' : 'status'">
    <PlateArt class="state__plate" :class="{ 'state__plate--spin': state === 'loading' }" :dish="{ id: 3, slug: '' }" />
    <span v-if="state === 'loading'">{{ message || $t('state.loading') }}</span>
    <template v-else-if="state === 'error'">
      <p>{{ message || $t('state.error') }}</p>
      <button class="btn btn--small" type="button" @click="$emit('retry')">{{ $t('state.retry') }}</button>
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
.state__plate {
  width: 110px;
}
.state__plate--spin {
  animation: spin 1.6s linear infinite;
}
@keyframes spin {
  to { rotate: 360deg; }
}
</style>
