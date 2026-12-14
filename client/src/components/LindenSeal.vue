<script setup>
defineProps({ label: { type: String, default: '' } })
</script>

<template>
  <svg class="seal" viewBox="0 0 120 120" role="img" :aria-label="label || undefined" :aria-hidden="label ? undefined : 'true'">
    <circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" stroke-width="2" />
    <circle cx="60" cy="60" r="50" fill="none" stroke="currentColor" stroke-width="1" />
    <g fill="none" stroke="currentColor" stroke-width="1" opacity=".55">
      <path v-for="i in 24" :key="i" :transform="`rotate(${i * 15} 60 60)`" d="M60 10.5v4" />
    </g>
    <!-- linden leaf: heart-shaped blade, serrated edge, palmate veins -->
    <g fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round">
      <path
        stroke-width="2"
        d="M60 88c-4-6-18-12-22-24-3-9 1-19 9-21 5-1.5 9 .5 13 5 4-4.5 8-6.5 13-5 8 2 12 12 9 21-4 12-18 18-22 24Z"
      />
      <path stroke-width="1.4" d="M60 48v40M60 58l-11-6M60 58l11-6M60 68l-14-5M60 68l14-5M60 78l-10-3M60 78l10-3" />
      <path stroke-width="2" d="M60 88v9" />
    </g>
  </svg>
</template>

<style scoped>
.seal {
  width: 100%;
  height: auto;
  display: block;
}
</style>
