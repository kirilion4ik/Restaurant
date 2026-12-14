<template>
  <span class="corners" aria-hidden="true">
    <svg v-for="c in ['tl', 'tr', 'br', 'bl']" :key="c" :class="['corner', c]" viewBox="0 0 40 40">
      <path d="M2 38V14h6V8h6V2h24" fill="none" stroke="currentColor" stroke-width="2" />
      <path d="M8 38V20h6v-6h6V8h18" fill="none" stroke="currentColor" stroke-width="1" />
      <rect x="2" y="2" width="6" height="6" fill="currentColor" />
    </svg>
  </span>
</template>

<style scoped>
.corners {
  position: absolute;
  inset: 0;
  pointer-events: none;
  color: var(--gold);
}
.corner {
  position: absolute;
  width: clamp(28px, 4vw, 44px);
  height: auto;
}
.tl { top: 10px; left: 10px; }
.tr { top: 10px; right: 10px; transform: scaleX(-1); }
.br { bottom: 10px; right: 10px; transform: scale(-1); }
.bl { bottom: 10px; left: 10px; transform: scaleY(-1); }
</style>
