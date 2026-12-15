<script setup>
import { LOCALES } from '../../i18n.js'

defineProps({ modelValue: { type: Object, required: true }, label: String, multiline: Boolean, required: Boolean, max: { type: Number, default: 200 } })
</script>

<template>
  <fieldset class="lang">
    <legend class="field__label">{{ label }}</legend>
    <label v-for="l in LOCALES" :key="l" class="lang__row">
      <span class="lang__code" :lang="l">{{ l.toUpperCase() }}</span>
      <textarea v-if="multiline" v-model="modelValue[l]" class="input" :maxlength="max" :required="required && l === 'uk'" :lang="l" />
      <input v-else v-model="modelValue[l]" class="input" :maxlength="max" :required="required" :lang="l" />
    </label>
  </fieldset>
</template>

<style scoped>
.lang {
  border: 0;
  margin: 0;
  padding: 0;
  display: grid;
  gap: var(--s2);
}
.lang legend {
  margin-bottom: var(--s2);
}
.lang__row {
  display: grid;
  grid-template-columns: 2.5rem 1fr;
  align-items: start;
  gap: var(--s2);
}
.lang__code {
  padding-top: 0.8rem;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--glaze);
}
</style>
