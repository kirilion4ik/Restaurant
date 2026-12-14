<script setup>
defineProps({ title: { type: String, required: true }, lead: String })
</script>

<template>
  <header class="head page">
    <h1>{{ title }}</h1>
    <p v-if="lead">{{ lead }}</p>
    <slot />
  </header>
</template>

<style scoped>
.head {
  padding-block: clamp(2.5rem, 6vw, 4.5rem) var(--s6);
  border-bottom: 1px solid rgb(233 185 73 / 0.5);
  margin-bottom: var(--s7);
}
h1 {
  font-size: clamp(2.6rem, 7vw, 5rem);
  color: var(--gold);
  text-transform: uppercase;
}
p {
  margin-top: var(--s4);
  max-width: 60ch;
  font-size: 1.1rem;
}
</style>
