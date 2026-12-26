<script setup>
import { computed, onMounted, ref } from 'vue';

const props = defineProps({ projects: { type: Array, required: true } });
const index = ref(0);
const current = computed(() => props.projects[index.value]);
const ready = ref(false);
onMounted(() => (ready.value = true));
</script>

<template>
  <h2>Featured project</h2>
  <div v-if="current" aria-live="polite">
    <h3><a :href="`/projects/${current.slug}`">{{ current.title }}</a></h3>
    <p>{{ current.description }}</p>
  </div>
  <p v-else>Projects coming soon.</p>
  <button v-if="ready && props.projects.length > 1" type="button" @click="index = (index + 1) % props.projects.length">
    Next project ({{ index + 1 }}/{{ props.projects.length }})
  </button>
</template>
