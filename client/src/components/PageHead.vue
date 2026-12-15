<script setup>
defineProps({ title: { type: String, required: true }, lead: String })
</script>

<template>
  <header class="head page">
    <h1 :key="title" v-letters>{{ title }}</h1>
    <p v-if="lead" v-rise>{{ lead }}</p>
    <slot />
  </header>
</template>

<style scoped>
.head {
  padding-block: calc(var(--bar) + clamp(2rem, 6vw, 5rem)) clamp(2rem, 4vw, 3.5rem);
}
h1 {
  font-size: clamp(2.3rem, 7.5vw, 6rem);
  color: var(--ochre);
  overflow-wrap: anywhere;
}
p {
  margin-top: var(--s4);
  max-width: 60ch;
  font-size: 1.15rem;
}
</style>
