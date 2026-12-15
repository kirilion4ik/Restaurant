<script setup>
import { computed } from 'vue'
import { foodUrl, rimUrl } from './art.js'

// dish needs id and slug; an uploaded photo takes the place of the drawn food.
const props = defineProps({ dish: { type: Object, required: true }, alt: { type: String, default: '' } })
const photo = computed(() => props.dish.images?.[0]?.url)
const food = computed(() => photo.value || foodUrl(props.dish.slug))
</script>

<template>
  <span class="art">
    <img class="art__rim" :src="rimUrl(dish.id)" alt="" width="600" height="600" draggable="false" />
    <img v-if="food" class="art__food" :class="{ 'art__food--photo': photo }" :src="food" :alt="alt" width="600" height="600" draggable="false" />
  </span>
</template>

<style scoped>
.art {
  position: relative;
  display: block;
  aspect-ratio: 1;
  border-radius: 50%;
  box-shadow: 0 0.6em 1.2em -0.2em rgb(12 20 10 / 0.35), 0 2.2em 3em -1em rgb(12 20 10 / 0.45);
}
.art img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.art .art__food--photo {
  inset: 18.5%;
  width: 63%;
  height: 63%;
  border-radius: 50%;
  object-fit: cover;
}
</style>
