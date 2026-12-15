<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink } from 'vue-router'
import { toCents } from '../api.js'
import { money, tr } from '../i18n.js'
import { addToCart } from '../store/cart.js'
import { site } from '../store/settings.js'
import { gsap } from '../motion/index.js'
import { flyToCart } from '../motion/fly.js'
import PlateArt from '../plate/PlateArt.vue'
import AppIcon from './AppIcon.vue'

const props = defineProps({ dishes: { type: Array, required: true } })
const emit = defineEmits(['ready', 'fail'])
const { locale, t } = useI18n()

// Ground that sets off each of the five rim paintings in plate/art.js.
const GROUNDS = ['copper', 'ochre', 'glaze', 'engobe', 'beet']
const root = ref(null)
const canvas = ref(null)
const thumbs = ref([])
const step = ref(0) // 0 is the opening, n is dish n-1
const ground = computed(() => (step.value ? GROUNDS[props.dishes[step.value - 1].id % GROUNDS.length] : 'ochre'))

const drive = { s: 0 }
const pointer = { x: 0, y: 0 }
const eased = { x: 0, y: 0 }
const entry = { x: 0.9, spin: -7 }
const mix = gsap.utils.interpolate
const inOut = gsap.parseEase('power2.inOut')
let spin = 0
let velocity = 0
let dragX = null
let plate
let ctx
let trigger
let resizer
let watcher
let visible = true
let gone = false

function frame(_time, delta) {
  if (!visible) return
  const w = canvas.value.clientWidth
  const h = canvas.value.clientHeight
  const wide = w > 860
  const k = inOut(Math.min(1, drive.s))
  eased.x += (pointer.x - eased.x) * 0.06
  eased.y += (pointer.y - eased.y) * 0.06
  velocity *= 0.95
  spin += velocity + delta * 0.00006
  const opening = wide ? { x: 0.21, y: 0.15, size: Math.min(h * 0.86, w * 0.52) } : { x: 0, y: -0.06, size: Math.min(w * 0.92, h * 0.5) }
  const serving = wide ? { x: 0, y: 0.1, size: Math.min(h * 0.64, w * 0.46) } : { x: 0, y: -0.03, size: Math.min(w * 0.84, h * 0.46) }
  plate.render({
    index: Math.max(0, drive.s - 1),
    x: mix(opening.x, serving.x, k) + entry.x,
    y: mix(opening.y, serving.y, k),
    size: mix(opening.size, serving.size, k),
    spin: spin + entry.spin - drive.s * 0.9,
    tiltX: mix(-0.62, -0.3, k) + eased.y * 0.22,
    tiltY: eased.x * 0.3
  })
}

function onMove(e) {
  pointer.x = (e.clientX / innerWidth) * 2 - 1
  pointer.y = (e.clientY / innerHeight) * 2 - 1
  if (dragX === null) return
  velocity = (e.clientX - dragX) * -0.0045
  dragX = e.clientX
}
function onDown(e) {
  if (!e.target.closest('a, button')) dragX = e.clientX
}
const onUp = () => (dragX = null)

function goTo(i) {
  window.scrollTo({ top: trigger.start + ((trigger.end - trigger.start) * i) / props.dishes.length, behavior: 'smooth' })
}
function add(i) {
  addToCart(props.dishes[i])
  flyToCart(thumbs.value[i])
}

onMounted(async () => {
  try {
    const { createPlateScene } = await import('../plate/scene.js')
    plate = await createPlateScene(canvas.value, props.dishes)
  } catch {
    if (!gone) emit('fail')
    return
  }
  if (gone) return plate.dispose()
  await nextTick()
  resizer = new ResizeObserver(plate.resize)
  resizer.observe(canvas.value.parentElement)
  watcher = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
  watcher.observe(root.value)
  const n = props.dishes.length
  ctx = gsap.context(() => {
    trigger = gsap.to(drive, {
      s: n, ease: 'none',
      onUpdate: () => (step.value = Math.round(drive.s)),
      scrollTrigger: {
        trigger: root.value, start: 'top top', end: 'bottom bottom', scrub: 0.5
      }
    }).scrollTrigger
    gsap.to(entry, { x: 0, spin: 0, duration: 1.9, ease: 'expo.out' })
  }, root.value)
  gsap.ticker.add(frame)
  emit('ready')
})
onUnmounted(() => {
  gone = true
  gsap.ticker.remove(frame)
  ctx?.revert()
  watcher?.disconnect()
  resizer?.disconnect()
  plate?.dispose()
})

const place = (i) => (i === step.value ? 'on' : i < step.value ? 'past' : 'next')
</script>

<template>
  <section
    ref="root"
    class="stage"
    :class="`ground-${ground}`"
    :style="{ height: `${100 + dishes.length * 85}svh` }"
    aria-labelledby="hero-title"
    @pointermove="onMove"
    @pointerdown="onDown"
    @pointerup="onUp"
    @pointercancel="onUp"
    @pointerleave="onUp"
  >
    <div class="stage__view">
      <p class="stage__brand" :class="place(0)" aria-hidden="true">
        <span v-for="(c, i) in t('brand.name')" :key="c + i" :style="{ '--i': i }">{{ c }}</span>
      </p>
      <canvas ref="canvas" class="stage__canvas" aria-hidden="true" />

      <div class="opening" :class="place(0)" :inert="step !== 0">
        <h1 id="hero-title">{{ tr(site.home?.hero_title, locale) || t('brand.tagline') }}</h1>
        <p>{{ tr(site.home?.hero_text, locale) }}</p>
        <div class="opening__actions">
          <RouterLink v-magnet class="btn btn--umber" :to="{ name: 'menu', params: { locale } }">{{ t('home.orderCta') }}<AppIcon name="arrow" :size="18" /></RouterLink>
          <RouterLink v-magnet class="btn btn--outline" :to="{ name: 'reserve', params: { locale } }">{{ t('home.reserveCta') }}</RouterLink>
        </div>
      </div>

      <article v-for="(d, i) in dishes" :key="d.id" class="serving" :class="place(i + 1)" :inert="step !== i + 1">
        <h2><span>{{ tr(d.name, locale) }}</span></h2>
        <div class="serving__about">
          <p>{{ tr(d.description, locale) }}</p>
          <p v-if="d.weight_g" class="num">{{ t('dish.grams', { n: d.weight_g }) }}</p>
          <RouterLink :to="{ name: 'dish', params: { locale, slug: d.slug } }">{{ t('dish.allergens') }}</RouterLink>
        </div>
        <div class="serving__buy">
          <strong class="num">{{ money(toCents(d.price), locale) }}</strong>
          <button class="btn serving__add" type="button" @click="add(i)">
            <AppIcon name="plus" :size="18" />{{ t('dish.add') }}<span class="visually-hidden">: {{ tr(d.name, locale) }}</span>
          </button>
        </div>
      </article>

      <nav class="thumbs" :class="place(0)" :inert="!step" :aria-label="t('home.featured')">
        <button
          v-for="(d, i) in dishes"
          :key="d.id"
          type="button"
          :aria-current="step === i + 1 ? 'true' : undefined"
          :aria-label="t('home.toDish', { name: tr(d.name, locale) })"
          @click="goTo(i + 1)"
        >
          <span :ref="(el) => (thumbs[i] = el)"><PlateArt :dish="d" /></span>
        </button>
      </nav>
      <p class="stage__hint" :class="place(0)">
        <svg viewBox="0 0 24 40" width="18" height="30" aria-hidden="true"><path d="M12 2v34M3 27l9 9 9-9" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" /></svg>
        {{ t('home.scrollHint') }}
      </p>
    </div>
  </section>
</template>

<style scoped>
.stage {
  --edge: max(calc((100% - 1320px) / 2), clamp(1rem, 4vw, 2.5rem));
  position: relative;
  touch-action: pan-y;
  transition: background-color 0.6s, color 0.45s;
}
.stage__view {
  position: sticky;
  top: 0;
  height: 100svh;
  min-height: 560px;
  overflow: hidden;
}
.stage__canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  cursor: grab;
}
.stage__canvas:active {
  cursor: grabbing;
}
.stage__brand {
  position: absolute;
  inset: calc(var(--bar) + 1vh) 0 auto;
  display: flex;
  justify-content: center;
  overflow: hidden;
  font-family: var(--display);
  font-size: min(13.4vw, 34svh);
  line-height: 1.14;
  user-select: none;
}
.stage__brand span {
  transition: transform 0.8s var(--ease-out) calc(var(--i) * 25ms);
  animation: letter 1.1s var(--ease-out) calc(var(--i) * 55ms) backwards;
}
.stage__brand.past span {
  transform: translateY(-115%);
}
@keyframes letter {
  from { transform: translateY(115%) rotate(12deg); }
}
.opening {
  position: absolute;
  left: var(--edge);
  bottom: clamp(1.5rem, 6svh, 4rem);
  width: min(30rem, 42%);
  display: grid;
  gap: var(--s4);
  transition: transform 0.7s var(--ease-out), opacity 0.35s;
  animation: up 1.1s var(--ease-out) 0.35s backwards;
}
@keyframes up {
  from { transform: translateY(60px); opacity: 0; }
}
.opening h1 {
  font-size: clamp(1.7rem, 3vw, 2.9rem);
}
.opening p {
  font-size: 1.15rem;
}
.opening__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--s3);
  margin-top: var(--s2);
}
.opening.past {
  transform: translateY(-80px);
  opacity: 0;
  pointer-events: none;
}
.btn--umber,
.serving__add {
  --btn-bg: var(--umber);
  --btn-fg: var(--engobe);
  --btn-pour: var(--beet);
  --btn-pour-fg: var(--engobe);
}

.serving {
  position: absolute;
  inset: calc(var(--bar) + 2svh) var(--edge) clamp(1.5rem, 6svh, 4rem);
  pointer-events: none;
}
.serving h2 {
  overflow: hidden;
  padding-bottom: 0.12em;
  text-align: center;
  font-size: clamp(1.9rem, 5.2vw, 5.6rem);
}
.serving h2 span {
  display: block;
  transition: transform 0.75s var(--ease-out);
}
.serving__about,
.serving__buy {
  position: absolute;
  bottom: 0;
  transition: transform 0.7s var(--ease-out), opacity 0.35s;
}
.serving.on .serving__about,
.serving.on .serving__buy {
  pointer-events: auto;
}
.serving__about {
  left: 0;
  width: min(21rem, 27%);
  display: grid;
  gap: var(--s2);
  justify-items: start;
  font-size: 1.1rem;
}
.serving__about a {
  font-weight: 600;
}
.serving__buy {
  right: 84px;
  display: grid;
  justify-items: end;
  gap: var(--s3);
}
.serving__buy strong {
  font-family: var(--display);
  font-weight: 400;
  font-size: clamp(2.2rem, 4.4vw, 4.2rem);
  line-height: 1;
}
.serving.next h2 span {
  transform: translateY(115%);
}
.serving.past h2 span {
  transform: translateY(-120%);
}
.serving.next :is(.serving__about, .serving__buy) {
  transform: translateY(50px);
  opacity: 0;
}
.serving.past :is(.serving__about, .serving__buy) {
  transform: translateY(-50px);
  opacity: 0;
}
.serving:not(.on) {
  visibility: hidden;
  transition: visibility 0s 0.5s;
}

.thumbs {
  position: absolute;
  right: var(--edge);
  bottom: clamp(1.5rem, 6svh, 4rem);
  display: grid;
  gap: var(--s2);
}
.thumbs {
  transition: opacity 0.4s, transform 0.7s var(--ease-out);
}
.thumbs.on {
  opacity: 0;
  transform: translateX(80px);
}
.thumbs button {
  width: 48px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: none;
  cursor: pointer;
}
.thumbs button span {
  display: block;
  font-size: 0.3rem;
  scale: 0.72;
  transition: scale 0.5s var(--ease-out), rotate 0.8s var(--ease-out);
}
.thumbs button:hover span,
.thumbs [aria-current] span {
  scale: 1.08;
  rotate: 120deg;
}
.stage__hint {
  display: none;
}

.ground-ochre { background: var(--ochre); color: var(--umber); }
.ground-engobe { background: var(--engobe); color: var(--umber); }
.ground-glaze { background: var(--glaze); color: var(--engobe); }
.ground-copper { background: var(--copper); color: var(--engobe); }
.ground-beet { background: var(--beet); color: var(--engobe); }
:is(.ground-glaze, .ground-copper, .ground-beet) .serving__add {
  --btn-bg: var(--ochre);
  --btn-fg: var(--umber);
  --btn-pour: var(--engobe);
  --btn-pour-fg: var(--umber);
}
.ground-ochre :focus-visible,
.ground-engobe :focus-visible {
  outline-color: var(--umber);
}

@media (min-width: 1100px) and (min-height: 700px) {
  .stage__hint {
    position: absolute;
    right: var(--edge);
    bottom: clamp(1.5rem, 6svh, 4rem);
    padding: 0.8rem 1.4rem;
    border-radius: 999px;
    background: var(--engobe);
    box-shadow: var(--shadow);
    display: flex;
    align-items: center;
    gap: var(--s3);
    max-width: 19rem;
    font-size: 0.95rem;
    font-weight: 500;
    transition: opacity 0.3s;
  }
  .stage__hint.past {
    opacity: 0;
    pointer-events: none;
  }
  .stage__hint svg {
    flex: none;
    animation: nudge 1.8s ease-in-out infinite;
  }
  @keyframes nudge {
    50% { transform: translateY(7px); }
  }
}
@media (max-width: 860px) {
  .opening {
    right: var(--edge);
    width: auto;
    gap: var(--s3);
  }
  .opening h1 {
    font-size: clamp(1.45rem, 6.4vw, 2.2rem);
  }
  .opening p {
    font-size: 1rem;
  }
  .thumbs {
    display: none;
  }
  .serving__about {
    right: 0;
    width: auto;
    bottom: 76px;
    font-size: 1rem;
    gap: var(--s1);
  }
  .serving__buy {
    left: 0;
    right: 0;
    grid-template-columns: 1fr auto;
    justify-items: start;
    align-items: center;
  }
}
</style>
