<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink } from 'vue-router'
import { api } from '../api.js'
import { tr } from '../i18n.js'
import { site } from '../store/settings.js'
import { calm, setMotion, gsap, ScrollTrigger, SplitText } from '../motion/index.js'
import PlateStage from '../components/PlateStage.vue'
import PlateArt from '../plate/PlateArt.vue'
import DishCard from '../components/DishCard.vue'
import StateBlock from '../components/StateBlock.vue'
import AppIcon from '../components/AppIcon.vue'

const { locale, t } = useI18n()
const dishes = ref([])
const state = ref('loading')
// Without WebGL, or when the visitor asks for less motion, the stage becomes a plain opening and a grid.
const still = ref(calm())
const root = ref(null)

const featured = computed(() => dishes.value.filter((d) => d.is_featured && d.is_available).slice(0, 5))
const table = computed(() => dishes.value.slice(0, 7))
const sections = computed(() => site.categories.map((c) => ({ ...c, dish: dishes.value.find((d) => d.category_slug === c.slug) })))
const steps = [['order', 'copper'], ['delivery', 'ochre'], ['reserve', 'beet'], ['allergens', 'engobe']]
const aboutLead = computed(() => tr(site.home?.about_text, locale.value).split(/\n{2,}/)[0])

async function load() {
  state.value = 'loading'
  try {
    dishes.value = await api('/dishes')
    state.value = 'ready'
    if (still.value || !featured.value.length) animate()
  } catch {
    state.value = 'error'
  }
}
onMounted(load)

let ctx
async function animate() {
  await nextTick()
  if (!root.value || ctx || calm()) return
  ctx = gsap.context(() => {
    // Ribbons run on their own and take speed and direction from the scroll.
    gsap.utils.toArray('.ribbon__run').forEach((run, i) => {
      const loop = gsap.fromTo(run, { xPercent: i ? -50 : 0 }, { xPercent: i ? 0 : -50, duration: 38, ease: 'none', repeat: -1 })
      loop.totalTime(38 * 50)
      ScrollTrigger.create({
        trigger: '.ribbons', start: 'top bottom', end: 'bottom top',
        onUpdate: (self) => {
          const rush = gsap.utils.clamp(1, 9, Math.abs(self.getVelocity()) / 260)
          gsap.timeline({ overwrite: true })
            .to(loop, { timeScale: rush * self.direction, duration: 0.25, overwrite: true })
            .to(loop, { timeScale: self.direction, duration: 1.2 })
        }
      })
    })

    gsap.from('.section-row', {
      xPercent: (i) => (i % 2 ? 14 : -14), autoAlpha: 0, duration: 1.1, ease: 'expo.out', stagger: 0.09,
      scrollTrigger: { trigger: '.sections nav', start: 'top 80%' }
    })

    // Each tile sinks back while the next one slides over it.
    const tiles = gsap.utils.toArray('.tile')
    tiles.forEach((tile, i) => {
      gsap.fromTo(tile.querySelector('.tile__plate'), { rotate: -70 }, {
        rotate: 110, ease: 'none', scrollTrigger: { trigger: tile, start: 'top bottom', end: '+=200%', scrub: 0.4 }
      })
      if (i === tiles.length - 1) return
      gsap.fromTo(tile.firstElementChild, { filter: 'brightness(1)' }, {
        scale: 0.9, rotate: i % 2 ? 2.5 : -2.5, filter: 'brightness(.62)', ease: 'none',
        scrollTrigger: { trigger: tiles[i + 1], start: 'top bottom', end: 'top top+=90', scrub: true }
      })
    })

    const lead = root.value.querySelector('.about__text')
    const split = SplitText.create(lead, { type: 'words' })
    gsap.fromTo(split.words, { opacity: 0.16 }, {
      opacity: 1, ease: 'none', stagger: 0.1, scrollTrigger: { trigger: lead, start: 'top 82%', end: 'bottom 55%', scrub: 0.4 }
    })
    gsap.fromTo('.about__plate', { xPercent: 55, rotate: 0 }, {
      xPercent: 10, rotate: 260, ease: 'none', scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'bottom top', scrub: 0.6 }
    })

    const turn = { trigger: '.visit', start: 'top bottom', end: 'bottom top', scrub: 0.6 }
    gsap.fromTo('.table__turn', { rotate: -50 }, { rotate: 60, ease: 'none', scrollTrigger: turn })
    gsap.fromTo('.table__seat > *', { rotate: 50 }, { rotate: -60, ease: 'none', scrollTrigger: { ...turn } })
    gsap.from('.table__seat', { scale: 0, duration: 0.9, ease: 'back.out(1.6)', stagger: 0.08, scrollTrigger: { trigger: '.table', start: 'top 65%' } })
  }, root.value)
  ScrollTrigger.refresh()
}
onUnmounted(() => ctx?.revert())

function settle(failed) {
  if (failed) still.value = true
  animate()
}

// The plate of the hovered menu section follows the pointer.
const hovered = ref(null)
const follower = ref(null)
let toX
let toY
function follow(e) {
  if (e.pointerType !== 'mouse' || calm()) return
  toX ||= gsap.quickTo(follower.value, 'x', { duration: 0.6, ease: 'power3' })
  toY ||= gsap.quickTo(follower.value, 'y', { duration: 0.6, ease: 'power3' })
  const box = e.currentTarget.getBoundingClientRect()
  toX(e.clientX - box.left)
  toY(e.clientY - box.top)
}
</script>

<template>
  <div ref="root" class="home">
    <PlateStage v-if="state === 'ready' && !still && featured.length" :dishes="featured" @ready="settle(false)" @fail="settle(true)" />
    <template v-else>
      <section class="plain" aria-labelledby="hero-title">
        <div class="page plain__grid">
          <div class="plain__copy">
            <p class="plain__brand" aria-hidden="true">{{ t('brand.name') }}</p>
            <h1 id="hero-title">{{ tr(site.home?.hero_title, locale) || t('brand.tagline') }}</h1>
            <p>{{ tr(site.home?.hero_text, locale) }}</p>
            <div class="actions">
              <RouterLink class="btn btn--umber" :to="{ name: 'menu', params: { locale } }">{{ t('home.orderCta') }}</RouterLink>
              <RouterLink class="btn btn--outline" :to="{ name: 'reserve', params: { locale } }">{{ t('home.reserveCta') }}</RouterLink>
            </div>
            <button v-if="calm()" class="motion" type="button" @click="setMotion(true)">{{ t('motion.on') }}</button>
          </div>
          <PlateArt v-if="state === 'ready' && featured[0]" :dish="featured[0]" :alt="tr(featured[0].name, locale)" />
        </div>
      </section>
      <section v-if="state === 'error' || (state === 'ready' && featured.length)" class="page featured" aria-labelledby="featured-title">
        <h2 id="featured-title" class="section-title">{{ t('home.featured') }}</h2>
        <StateBlock v-if="state === 'error'" state="error" @retry="load" />
        <div v-else class="featured__grid"><DishCard v-for="d in featured" :key="d.id" :dish="d" /></div>
      </section>
    </template>

    <div v-if="dishes.length" class="ribbons" aria-hidden="true">
      <div v-for="n in 2" :key="n" class="ribbon" :class="`ribbon--${n}`">
        <div class="ribbon__run">
          <span v-for="(d, i) in [...dishes, ...dishes]" :key="i">{{ tr(d.name, locale) }}<PlateArt :dish="d" /></span>
        </div>
      </div>
    </div>

    <section class="sections" aria-labelledby="sections-title" @pointermove="follow" @pointerleave="hovered = null">
      <div class="page sections__head">
        <h2 id="sections-title" :key="locale" v-letters class="section-title">{{ t('home.categories') }}</h2>
        <RouterLink v-magnet class="btn btn--glaze" :to="{ name: 'menu', params: { locale } }">{{ t('home.fullMenu') }}<AppIcon name="arrow" :size="18" /></RouterLink>
      </div>
      <nav :aria-label="t('home.categories')">
        <RouterLink
          v-for="c in sections"
          :key="c.id"
          class="section-row"
          :to="{ name: 'menu', params: { locale, category: c.slug } }"
          @pointerenter="hovered = c.dish"
        >
          <span class="section-row__in page">
            <span class="section-row__name">{{ tr(c.name, locale) }}</span>
            <span class="num">{{ t('home.dishCount', c.dish_count) }}</span>
            <PlateArt v-if="c.dish" class="section-row__plate" :dish="c.dish" />
          </span>
        </RouterLink>
      </nav>
      <div ref="follower" class="follower" aria-hidden="true">
        <PlateArt v-if="hovered" :key="hovered.id" class="follower__plate" :dish="hovered" />
      </div>
    </section>

    <section class="tiles" aria-labelledby="how-title">
      <h2 id="how-title" :key="locale" v-letters class="page section-title">{{ t('home.howTitle') }}</h2>
      <ol>
        <li v-for="([s, color], i) in steps" :key="s" class="tile">
          <div class="tile__in" :class="`tile--${color}`">
            <h3>{{ t(`home.how.${s}.title`) }}</h3>
            <p>{{ t(`home.how.${s}.text`) }}</p>
            <div class="tile__plate" aria-hidden="true"><PlateArt v-if="dishes.length" :dish="dishes[[3, 14, 8, 2][i] % dishes.length]" /></div>
          </div>
        </li>
      </ol>
    </section>

    <section class="about" aria-labelledby="about-title">
      <div class="page about__grid">
        <h2 id="about-title" class="about__title">{{ tr(site.home?.about_title, locale) }}</h2>
        <p :key="aboutLead" class="about__text">{{ aboutLead }}</p>
        <RouterLink class="btn btn--outline" :to="{ name: 'about', params: { locale } }">{{ t('home.aboutMore') }}</RouterLink>
      </div>
      <PlateArt class="about__plate" :dish="{ id: 3, slug: '' }" aria-hidden="true" />
    </section>

    <section class="visit" aria-labelledby="visit-title">
      <div class="page visit__grid">
        <div>
          <h2 id="visit-title" :key="locale" v-letters class="section-title">{{ t('home.visit') }}</h2>
          <dl v-if="site.contacts">
            <div><dt>{{ t('contacts.address') }}</dt><dd>{{ site.contacts.address }}</dd></div>
            <div><dt>{{ t('contacts.hours') }}</dt><dd>{{ tr(site.contacts.hours, locale) }}</dd></div>
            <div><dt>{{ t('contacts.phone') }}</dt><dd><a :href="`tel:${site.contacts.phone.replace(/\s/g, '')}`">{{ site.contacts.phone }}</a></dd></div>
          </dl>
        </div>
        <div class="table">
          <div class="table__turn" aria-hidden="true">
            <div v-for="(d, i) in table" :key="d.id" class="table__seat" :style="{ '--a': `${(i * 360) / table.length}deg` }"><PlateArt :dish="d" /></div>
          </div>
          <RouterLink v-magnet class="table__cta" :to="{ name: 'reserve', params: { locale } }">{{ t('home.reserveCta') }}</RouterLink>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.home {
  margin-bottom: calc(-1 * var(--s9));
}
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--s3);
}
.btn--umber {
  --btn-bg: var(--umber);
  --btn-fg: var(--engobe);
}

.plain {
  min-height: 100svh;
  display: grid;
  align-items: center;
  padding-block: calc(var(--bar) + var(--s5)) var(--s7);
  background: var(--ochre);
  color: var(--umber);
}
.plain__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(340px, 100%), 1fr));
  align-items: center;
  gap: var(--s7);
}
.plain__copy {
  display: grid;
  gap: var(--s4);
}
.plain__brand {
  font-family: var(--display);
  font-size: clamp(2.6rem, 6.4vw, 5.4rem);
  line-height: 1.1;
}
.plain h1 {
  font-size: clamp(1.6rem, 3vw, 2.6rem);
}
.motion {
  justify-self: start;
  min-height: 44px;
  padding: 0;
  border: 0;
  background: none;
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 0.25em;
  cursor: pointer;
}
.featured {
  padding-block: var(--s8);
}
.featured__grid {
  margin-top: var(--s6);
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(250px, 100%), 1fr));
  gap: var(--s7) var(--s6);
}

.ribbons {
  padding-block: clamp(3rem, 8vw, 6.5rem);
  background: var(--engobe);
  overflow: hidden;
}
.ribbon {
  width: 110%;
  margin-left: -5%;
  padding-block: 0.5rem;
  background: var(--beet);
  color: var(--engobe);
  rotate: -2.5deg;
}
.ribbon--2 {
  margin-top: -0.6rem;
  background: var(--ochre);
  color: var(--umber);
  rotate: 1.8deg;
}
.ribbon__run {
  display: flex;
  width: max-content;
}
.ribbon__run > span {
  display: inline-flex;
  align-items: center;
  gap: 0.5em;
  padding-inline: 0.25em;
  font-family: var(--display);
  font-size: clamp(1.5rem, 3.4vw, 3rem);
  line-height: 1.35;
  white-space: nowrap;
}
.ribbon .art {
  width: 1.5em;
  box-shadow: none;
}

.sections {
  position: relative;
  padding-block: var(--s7) var(--s9);
  background: var(--engobe);
  color: var(--umber);
  overflow: hidden;
}
.sections .section-title {
  color: var(--umber);
}
.sections__head {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  justify-content: space-between;
  gap: var(--s5);
  margin-bottom: var(--s6);
}
.section-row {
  position: relative;
  display: block;
  text-decoration: none;
  isolation: isolate;
}
.section-row::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  background: var(--copper);
  transform: scaleY(0);
  transform-origin: bottom;
  transition: transform 0.5s var(--ease-out);
}
.section-row__in {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--s5);
  padding-block: clamp(0.9rem, 2vw, 1.5rem);
  border-top: 2px solid var(--umber);
  transition: color 0.25s;
}
.section-row:last-child .section-row__in {
  border-bottom: 2px solid var(--umber);
}
.section-row__name {
  font-family: var(--display);
  font-size: clamp(1.6rem, 6vw, 5rem);
  line-height: 1.1;
  transition: translate 0.6s var(--ease-out);
}
.section-row__in > .num {
  margin-left: auto;
  font-weight: 500;
  white-space: nowrap;
}
.section-row__plate {
  display: none;
}
.section-row:focus-visible {
  outline-color: var(--beet);
  outline-offset: -3px;
}
@media (hover: hover) {
  .section-row:hover::before {
    transform: none;
  }
  .section-row:hover .section-row__in {
    color: var(--engobe);
  }
  .section-row:hover .section-row__name {
    translate: 2rem;
  }
}
.follower {
  position: absolute;
  left: 0;
  top: 0;
  z-index: 3;
  pointer-events: none;
}
.follower__plate {
  width: min(24vw, 340px);
  translate: -50% -50%;
  animation: serve 0.7s var(--ease-out);
}
@keyframes serve {
  from { scale: 0.3; rotate: -160deg; opacity: 0; }
}
@media (hover: none) {
  .follower {
    display: none;
  }
  .section-row__plate {
    display: block;
    flex: none;
    width: clamp(64px, 18vw, 96px);
    font-size: 0.4rem;
  }
}

.tiles {
  padding-block: var(--s9) var(--s8);
}
.tiles ol {
  list-style: none;
  margin: var(--s6) 0 0;
  padding: 0;
}
.tile {
  position: sticky;
  top: 90px;
  width: var(--page);
  margin: 0 auto var(--s5);
}
.tile__in {
  position: relative;
  min-height: min(72svh, 620px);
  padding: clamp(1.75rem, 5vw, 4.5rem);
  border-radius: clamp(24px, 4vw, 48px);
  overflow: hidden;
}
.tile h3 {
  position: relative;
  z-index: 1;
  font-size: clamp(2.2rem, 7vw, 6rem);
}
.tile p {
  position: relative;
  z-index: 1;
  margin-top: var(--s5);
  max-width: 24ch;
  font-size: clamp(1.15rem, 2vw, 1.6rem);
  line-height: 1.4;
}
.tile__plate {
  position: absolute;
  right: -8%;
  bottom: -34%;
  width: min(62%, 760px);
}
.tile--copper { background: var(--copper); }
.tile--ochre { background: var(--ochre); color: var(--umber); }
.tile--beet { background: var(--beet); }
.tile--engobe { background: var(--engobe); color: var(--umber); }

.about {
  position: relative;
  padding-block: clamp(5rem, 14vw, 11rem);
  overflow: hidden;
}
.about__grid {
  position: relative;
  z-index: 1;
  display: grid;
  justify-items: start;
  gap: var(--s6);
}
.about__title {
  font-size: 1.5rem;
  color: var(--ochre);
}
.about__text {
  max-width: 24ch;
  font-family: var(--display);
  font-size: clamp(1.6rem, 4.2vw, 3.6rem);
  line-height: 1.22;
  letter-spacing: -0.01em;
}
.about__plate {
  position: absolute;
  right: 0;
  top: 22%;
  width: min(44vw, 620px);
}

.visit {
  padding-block: clamp(4rem, 9vw, 8rem);
  background: var(--ochre);
  color: var(--umber);
  overflow: hidden;
}
.visit .section-title {
  color: var(--umber);
}
.visit :focus-visible {
  outline-color: var(--umber);
}
.visit__grid {
  display: grid;
  grid-template-columns: 1fr minmax(0, 1.15fr);
  align-items: center;
  gap: var(--s7);
}
.visit dl {
  display: grid;
  gap: var(--s5);
  margin: var(--s6) 0 0;
}
.visit dt {
  font-weight: 500;
}
.visit dd {
  margin: 0;
  font-family: var(--display);
  font-size: clamp(1.2rem, 2.2vw, 1.8rem);
  line-height: 1.25;
}
.table {
  position: relative;
  aspect-ratio: 1;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: var(--umber);
  box-shadow: var(--shadow-lift);
}
.table__turn {
  position: absolute;
  inset: 0;
}
.table__seat {
  position: absolute;
  left: 37.5%;
  top: 37.5%;
  width: 25%;
  translate: calc(cos(var(--a)) * 136%) calc(sin(var(--a)) * 136%);
}
.table__cta {
  position: relative;
  display: grid;
  place-items: center;
  width: 36%;
  aspect-ratio: 1;
  padding: 0.5rem;
  border-radius: 50%;
  background: var(--beet);
  color: var(--engobe);
  font-family: var(--display);
  font-size: clamp(0.72rem, 1.7vw, 1.5rem);
  line-height: 1.2;
  text-align: center;
  text-decoration: none;
  transition: background-color 0.3s, color 0.3s, scale 0.5s var(--ease-out);
}
.table__cta:hover {
  background: var(--engobe);
  color: var(--umber);
  scale: 1.08;
}
.visit .table__cta:focus-visible {
  outline-color: var(--engobe);
  border-radius: 50%;
}

@media (max-width: 860px) {
  .visit__grid {
    grid-template-columns: 1fr;
  }
  .tile__in {
    min-height: 66svh;
  }
  .tile__plate {
    width: 105%;
    right: -22%;
    bottom: -20%;
  }
  .about__plate {
    top: auto;
    bottom: -12%;
    opacity: 0.35;
    width: 80vw;
  }
}
</style>
