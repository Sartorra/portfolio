<script setup>
import { nextTick, onMounted, ref } from 'vue';

const props = defineProps({
  projects: { type: Array, required: true },
  profile: { type: Object, required: true },
});
const commands = ['help', 'about', 'projects', 'contact', 'clear'];
const input = ref('');
const history = ref([{ command: 'about' }]);
const log = ref(null);
const ready = ref(false);
onMounted(() => (ready.value = true));

async function run(raw) {
  const command = raw.trim().toLowerCase();
  input.value = '';
  if (!command) return;
  if (command === 'clear') history.value = [];
  else history.value.push({ command });
  await nextTick();
  log.value.scrollTop = log.value.scrollHeight;
}
</script>

<template>
  <div ref="log" class="log" role="log">
    <div v-for="(entry, i) in history" :key="i">
      <p class="prompt">$ {{ entry.command }}</p>
      <p v-if="entry.command === 'help'">Commands: {{ commands.join(', ') }}</p>
      <template v-else-if="entry.command === 'about'">
        <p>{{ props.profile.name }}. {{ props.profile.intro }}.</p>
        <p v-for="line in props.profile.about" :key="line">{{ line }}</p>
        <p>Type "help" to look around.</p>
      </template>
      <ul v-else-if="entry.command === 'projects'">
        <li v-for="p in props.projects" :key="p.slug"><a :href="`/projects/${p.slug}`">{{ p.title }}</a>: {{ p.description }}</li>
      </ul>
      <p v-else-if="entry.command === 'contact'"><a :href="`mailto:${props.profile.email}`">{{ props.profile.email }}</a></p>
      <p v-else>command not found: {{ entry.command }}. Try "help".</p>
    </div>
  </div>
  <form v-if="ready" @submit.prevent="run(input)">
    <label for="cmd">$</label>
    <input id="cmd" v-model="input" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="type a command" />
  </form>
  <nav v-if="ready" aria-label="Commands">
    <button v-for="c in commands" :key="c" type="button" @click="run(c)">{{ c }}</button>
  </nav>
</template>
