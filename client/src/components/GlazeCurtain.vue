<script setup>
import { onMounted, ref } from 'vue'
import { mountGlaze } from '../motion/transition.js'

const under = ref(null)
const over = ref(null)
onMounted(() => mountGlaze([under.value, over.value]))
</script>

<template>
  <svg class="curtain" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <path ref="under" fill="var(--ochre)" />
    <path ref="over" fill="var(--copper)" />
  </svg>
</template>

<style scoped>
.curtain {
  position: fixed;
  inset: 0;
  z-index: 60;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
</style>
