
<script setup>
import { ref, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink } from 'vue-router'
import { api } from '../api.js'
import { tr } from '../i18n.js'
import { site } from '../store/settings.js'
import DishLabel from '../components/DishLabel.vue'
import DecoCorners from '../components/DecoCorners.vue'
import LindenSeal from '../components/LindenSeal.vue'
import StateBlock from '../components/StateBlock.vue'
import AppIcon from '../components/AppIcon.vue'

const { locale, t } = useI18n()
const featured = ref([])
const state = ref('loading')

async function load() {
  state.value = 'loading'
  try {
    featured.value = await api('/dishes?featured=1')
    state.value = 'ready'
  } catch {
    state.value = 'error'
  }
}
onMounted(load)

const lead = computed(() => featured.value[0])
const rest = computed(() => featured.value.slice(1, 7))
const gallery = computed(() => featured.value.flatMap((d) => d.images.map((img) => ({ ...img, name: d.name }))).slice(0, 6))
const steps = ['order', 'delivery', 'reserve', 'allergens']
</script>

<template>
  <div class="home">
    <section class="lid page rule-frame" aria-labelledby="lid-title">
      <DecoCorners />
      <div class="lid__grid">
        <div class="lid__copy">
          <p class="lid__brand" aria-hidden="true">{{ t('brand.name') }}</p>
          <h1 id="lid-title" class="lid__title">{{ tr(site.home?.hero_title, locale) || t('brand.tagline') }}</h1>
          <p class="lid__text">{{ tr(site.home?.hero_text, locale) }}</p>
          <div class="lid__actions">
            <RouterLink class="plate" :to="{ name: 'menu', params: { locale } }">{{ t('home.orderCta') }}<AppIcon name="arrow" :size="18" /></RouterLink>
            <RouterLink class="plate plate--outline" :to="{ name: 'reserve', params: { locale } }">{{ t('home.reserveCta') }}</RouterLink>
          </div>
        </div>
        <div class="lid__lead">
          <DishLabel v-if="lead" :dish="lead" hero heading-level="h2" />
          <p v-if="lead && site.contacts?.demo" class="lid__demo">{{ t('brand.demoNotice') }}</p>
          <div v-else class="lid__seal"><LindenSeal /></div>
        </div>
      </div>

      <nav class="compartments" :aria-label="t('home.categories')">
        <RouterLink
          v-for="c in site.categories"
          :key="c.id"
          class="compartment"
          :to="{ name: 'menu', params: { locale, category: c.slug } }"
        >
          <span class="compartment__name">{{ tr(c.name, locale) }}</span>
          <span class="compartment__count num">{{ t('home.dishCount', c.dish_count) }}</span>
        </RouterLink>
      </nav>
    </section>

    <section class="page block" aria-labelledby="featured-title">
      <div class="block__head">
        <h2 id="featured-title" class="section-title">{{ t('home.featured') }}</h2>
        <RouterLink class="block__more" :to="{ name: 'menu', params: { locale } }">{{ t('home.fullMenu') }}<AppIcon name="arrow" :size="18" /></RouterLink>
      </div>
      <StateBlock v-if="state !== 'ready'" :state="state" @retry="load" />
      <div v-else class="shelf">
        <DishLabel v-for="d in rest" :key="d.id" :dish="d" />
      </div>
    </section>

    <section class="page sheet rule-frame" aria-labelledby="how-title">
      <DecoCorners />
      <h2 id="how-title" class="section-title">{{ t('home.howTitle') }}</h2>
      <ol class="how">
        <li v-for="s in steps" :key="s">
          <h3>{{ t(`home.how.${s}.title`) }}</h3>
          <p>{{ t(`home.how.${s}.text`) }}</p>
        </li>
      </ol>
    </section>

    <section class="page about" aria-labelledby="about-title">
      <div class="about__seal"><LindenSeal /></div>
      <div class="about__copy">
        <h2 id="about-title" class="section-title">{{ tr(site.home?.about_title, locale) }}</h2>
        <p>{{ tr(site.home?.about_text, locale) }}</p>
        <RouterLink class="plate plate--outline" :to="{ name: 'about', params: { locale } }">{{ t('home.aboutMore') }}</RouterLink>
      </div>
    </section>

    <section v-if="gallery.length" class="page block" aria-labelledby="gallery-title">
      <h2 id="gallery-title" class="section-title">{{ t('home.gallery') }}</h2>
      <div class="gallery">
        <figure v-for="img in gallery" :key="img.id">
          <img :src="img.url" :alt="tr(img.name, locale)" loading="lazy" />
        </figure>
      </div>
    </section>

    <section v-if="site.contacts" class="page visit rule-frame" aria-labelledby="visit-title">
      <DecoCorners />
      <h2 id="visit-title" class="section-title">{{ t('home.visit') }}</h2>
      <dl class="visit__facts">
        <div><dt>{{ t('contacts.address') }}</dt><dd>{{ site.contacts.address }}</dd></div>
        <div><dt>{{ t('contacts.hours') }}</dt><dd>{{ tr(site.contacts.hours, locale) }}</dd></div>
        <div><dt>{{ t('contacts.phone') }}</dt><dd><a :href="`tel:${site.contacts.phone.replace(/\s/g, '')}`">{{ site.contacts.phone }}</a></dd></div>
      </dl>
      <div class="lid__actions">
        <RouterLink class="plate" :to="{ name: 'reserve', params: { locale } }">{{ t('home.reserveCta') }}</RouterLink>
        <RouterLink class="plate plate--outline" :to="{ name: 'contacts', params: { locale } }">{{ t('nav.contacts') }}</RouterLink>
      </div>
    </section>
  </div>
</template>

<style scoped>
.lid {
  position: relative;
  margin-top: var(--s5);
  padding: clamp(2rem, 4vw, 3rem) clamp(1.25rem, 5vw, 4.5rem) clamp(1.5rem, 3vw, 2.5rem);
  min-height: calc(100dvh - 68px - var(--s5));
  display: grid;
  grid-template-rows: 1fr auto;
  animation: lid 1.2s var(--ease-out) both;
}
@keyframes lid {
  from { clip-path: inset(6% 4% round 4px); }
  to { clip-path: inset(0 round 0); }
}
.lid__grid {
  display: grid;
  grid-template-columns: minmax(0, 1.7fr) minmax(280px, 1fr);
  gap: clamp(2rem, 5vw, 4.5rem);
  align-items: center;
}
.lid__brand {
  font-family: var(--display);
  font-size: clamp(4.2rem, 13vw, 7rem);
  line-height: 0.85;
  letter-spacing: 0.06em;
  color: var(--gold);
  text-transform: uppercase;
  margin-left: -0.04em;
}
.lid__title {
  margin-top: var(--s5);
  max-width: 18ch;
  font-size: clamp(1.7rem, 3.2vw, 2.6rem);
  text-transform: uppercase;
  line-height: 1.2;
}
.lid__text {
  margin-top: var(--s4);
  max-width: 46ch;
  font-size: 1.1rem;
}
.lid__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--s3);
  margin-top: var(--s6);
}
.lid__demo {
  margin-top: var(--s3);
  font-size: 0.85rem;
  color: var(--gold);
}
.lid__lead {
  transform: rotate(2deg);
}
.lid__seal {
  color: var(--gold);
  max-width: 280px;
  margin-inline: auto;
}

.compartments {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 1fr;
  margin-top: clamp(1.5rem, 3vw, 2rem);
  border: 1px solid var(--gold);
  gap: 1px;
  background: var(--gold);
}
.compartment {
  display: grid;
  gap: var(--s1);
  padding: var(--s4) var(--s5);
  text-decoration: none;
  background: var(--ultra);
  transition: background-color 0.25s, color 0.25s;
}
.compartment:hover {
  background: var(--gold);
  color: var(--ink);
}
.compartment__name {
  font-family: var(--display);
  font-size: 1.35rem;
  text-transform: uppercase;
  line-height: 1.1;
}
.compartment__count {
  font-size: 0.8rem;
  font-weight: 500;
  letter-spacing: 0.06em;
}

.block {
  margin-top: var(--s9);
}
.block__head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: end;
  gap: var(--s4);
  margin-bottom: var(--s6);
}
.block__more {
  display: inline-flex;
  align-items: center;
  gap: var(--s2);
  font-weight: 600;
  color: var(--gold);
  text-decoration: none;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  font-size: 0.85rem;
  white-space: nowrap;
}
.block__more:hover {
  text-decoration: underline;
}
.shelf {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: var(--s6) var(--s5);
}

.sheet {
  position: relative;
  margin-top: var(--s9);
  padding: clamp(2rem, 5vw, 4rem);
}
.how {
  list-style: none;
  margin: var(--s6) 0 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
}
.how li {
  padding: 0 var(--s5);
  border-left: 1px solid var(--gold);
}
.how li:first-child {
  padding-left: 0;
  border-left: 0;
}
.how h3 {
  font-size: 1.3rem;
  text-transform: uppercase;
  color: var(--gold);
  margin-bottom: var(--s2);
}

.about {
  margin-top: var(--s9);
  display: grid;
  grid-template-columns: minmax(160px, 0.6fr) 1.4fr;
  gap: clamp(2rem, 6vw, 5rem);
  align-items: center;
}
.about__seal {
  color: var(--gold);
  max-width: 260px;
}
.about__copy {
  display: grid;
  gap: var(--s5);
  justify-items: start;
}
.about__copy p {
  max-width: 62ch;
  font-size: 1.1rem;
  white-space: pre-line;
}

.gallery {
  margin-top: var(--s6);
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: var(--s4);
}
.gallery figure {
  margin: 0;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  box-shadow: inset 0 0 0 1px var(--gold);
}
.gallery img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.visit {
  position: relative;
  margin-top: var(--s9);
  padding: clamp(2.5rem, 5vw, 4rem);
}
.visit__facts {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--s5);
  margin: var(--s6) 0 0;
}
.visit__facts dt {
  font-size: 0.8rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--gold);
}
.visit__facts dd {
  margin: var(--s1) 0 0;
  font-size: 1.15rem;
}

@media (max-width: 900px) {
  .lid__grid,
  .about {
    grid-template-columns: 1fr;
  }
  .lid__lead {
    max-width: 380px;
    transform: rotate(1.5deg);
  }
  .how {
    grid-template-columns: 1fr 1fr;
    gap: var(--s5) 0;
  }
  .how li:nth-child(3) {
    padding-left: 0;
    border-left: 0;
  }
  .compartment {
    border-bottom: 1px solid var(--gold);
  }
  .visit__facts {
    grid-template-columns: 1fr;
  }
  .about__seal {
    max-width: 140px;
  }
}
@media (max-width: 520px) {
  .how {
    grid-template-columns: 1fr;
  }
  .how li {
    padding-left: 0;
    border-left: 0;
  }
}
@media (max-width: 720px) {
  .compartments {
    grid-auto-flow: row;
    grid-template-columns: 1fr 1fr;
  }
  .compartment:last-child:nth-child(odd) {
    grid-column: 1 / -1;
  }
}
@media (max-width: 520px) {
  .compartment {
    padding: var(--s3) var(--s4);
  }
  .compartment__name {
    font-size: 1.1rem;
    overflow-wrap: anywhere;
  }
}
</style>
