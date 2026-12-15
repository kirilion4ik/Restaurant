<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { calm, gsap } from '../motion/index.js'
import PlateArt from '../plate/PlateArt.vue'

// One dish on the WebGL plate, spun by dragging. The flat drawing stays when WebGL is missing or motion is unwanted.
const props = defineProps({ dish: { type: Object, required: true }, alt: String })
const root = ref(null)
const canvas = ref(null)
const live = ref(false)
const pose = { spin: -6, lift: 0.5 }
const lean = { x: 0, y: 0 }
const aim = { x: 0, y: 0 }
let velocity = 0
let lastX = null
let plate
let resizer
let gone = false

function frame(_time, delta) {
  lean.x += (aim.x - lean.x) * 0.07
  lean.y += (aim.y - lean.y) * 0.07
  velocity *= 0.96
  pose.spin += velocity + delta * 0.00005
  const size = canvas.value.clientWidth
  plate.render({ index: 0, x: 0, y: pose.lift, size: size * 0.84, spin: pose.spin, tiltX: -0.42 + lean.y * 0.3, tiltY: lean.x * 0.35 })
}
function onMove(e) {
  const b = root.value.getBoundingClientRect()
  aim.x = ((e.clientX - b.left) / b.width) * 2 - 1
  aim.y = ((e.clientY - b.top) / b.height) * 2 - 1
  if (lastX === null) return
  velocity = (e.clientX - lastX) * -0.005
  lastX = e.clientX
}
function onDown(e) {
  lastX = e.clientX
  root.value.setPointerCapture(e.pointerId)
}
function onUp() {
  lastX = null
}
function onLeave() {
  aim.x = aim.y = 0
}

onMounted(async () => {
  if (calm()) return
  try {
    const { createPlateScene } = await import('../plate/scene.js')
    plate = await createPlateScene(canvas.value, [props.dish])
  } catch {
    return
  }
  if (gone) return plate.dispose()
  live.value = true
  resizer = new ResizeObserver(plate.resize)
  resizer.observe(root.value)
  gsap.to(pose, { spin: 0, lift: 0, duration: 1.6, ease: 'expo.out' })
  gsap.ticker.add(frame)
})
onUnmounted(() => {
  gone = true
  gsap.ticker.remove(frame)
  gsap.killTweensOf(pose)
  resizer?.disconnect()
  plate?.dispose()
})
</script>

<template>
  <div
    ref="root"
    class="spin"
    :class="{ live }"
    role="img"
    :aria-label="alt"
    @pointermove="onMove"
    @pointerdown="onDown"
    @pointerup="onUp"
    @pointercancel="onUp"
    @pointerleave="onLeave"
  >
    <PlateArt v-if="!live" class="spin__flat" :dish="dish" />
    <canvas ref="canvas" />
  </div>
</template>

<style scoped>
.spin {
  position: relative;
  aspect-ratio: 1;
  touch-action: pan-y;
  user-select: none;
}
.live {
  cursor: grab;
}
.live:active {
  cursor: grabbing;
}
.spin__flat {
  position: absolute;
  inset: 8%;
}
canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
</style>
