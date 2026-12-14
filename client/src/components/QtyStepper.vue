<script setup>
import AppIcon from './AppIcon.vue'
const props = defineProps({ modelValue: { type: Number, required: true }, min: { type: Number, default: 1 }, label: String })
const emit = defineEmits(['update:modelValue'])
const set = (v) => emit('update:modelValue', Math.max(props.min, Math.min(50, v)))
</script>

<template>
  <div class="stepper" role="group" :aria-label="label">
    <button type="button" :aria-label="$t('cart.decrease')" :disabled="modelValue <= min" @click="set(modelValue - 1)">
      <AppIcon name="minus" :size="18" />
    </button>
    <output class="num" aria-live="polite">{{ modelValue }}</output>
    <button type="button" :aria-label="$t('cart.increase')" :disabled="modelValue >= 50" @click="set(modelValue + 1)">
      <AppIcon name="plus" :size="18" />
    </button>
  </div>
</template>

<style scoped>
.stepper {
  display: inline-grid;
  grid-template-columns: 40px 2.5ch 40px;
  align-items: center;
  border: 1px solid currentColor;
  border-radius: var(--radius);
  height: 44px;
}
.stepper button {
  display: grid;
  place-items: center;
  height: 100%;
  border: 0;
  background: none;
  cursor: pointer;
  border-radius: var(--radius);
}
.stepper button:hover:not(:disabled) {
  background: rgb(22 40 92 / 0.08);
}
.stepper button:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}
output {
  text-align: center;
  font-weight: 600;
}
</style>
