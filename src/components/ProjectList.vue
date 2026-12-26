<script setup>
import { computed, ref } from 'vue';

const props = defineProps({ projects: { type: Array, required: true } });
const query = ref('');
const shown = computed(() => {
  const q = query.value.trim().toLowerCase();
  return props.projects.filter((p) => `${p.title} ${p.description}`.toLowerCase().includes(q));
});
</script>

<template>
  <label class="search">Search projects <input v-model="query" type="search" /></label>
  <ul class="grid">
    <li v-for="p in shown" :key="p.slug">
      <h3><a :href="`/projects/${p.slug}`">{{ p.title }}</a></h3>
      <p>{{ p.description }}</p>
    </li>
  </ul>
  <p v-if="!shown.length">No matching projects.</p>
</template>

<style scoped>
.search { display: block; max-width: 24rem; font-weight: 600; }
input { display: block; box-sizing: border-box; width: 100%; margin-top: 0.25rem; padding: 0.65rem 0.75rem; font: inherit; color: var(--text); background: var(--surface); border: 2px solid #80858f; border-radius: var(--radius); }
.grid { display: grid; gap: 1rem; grid-template-columns: repeat(auto-fill, minmax(min(18rem, 100%), 1fr)); padding: 0; list-style: none; }
li { background: var(--surface); border-top: 6px solid var(--accent); border-radius: var(--radius); padding: 1.5rem; }
h3 { margin: 0 0 0.5rem; font-size: 1.35rem; }
p { color: var(--muted); }
li p { margin: 0; }
</style>
