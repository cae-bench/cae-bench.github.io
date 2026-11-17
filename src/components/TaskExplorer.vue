<script setup lang="ts">
import { computed, ref, watch } from "vue";
import SelectMenu from "./atom/SelectMenu.vue";
import type { Task } from "../data/benchmark";
import { asset, familyNames } from "../data/benchmark";
import { filterTasks, taskName } from "../lib/charts";
const props = defineProps<{ tasks: Task[] }>();
const family = ref("all");
const query = ref("");
const limit = ref(10);
const familyOptions = [{ value: "all", label: "All task groups" }, ...Object.entries(familyNames).map(([value,label]) => ({ value,label }))];
const filtered = computed(() => filterTasks(props.tasks,family.value,query.value));
const visible = computed(() => filtered.value.slice(0,limit.value));
watch([family,query],() => { limit.value = 10; });
</script>
<template>
  <section id="tasks" class="section-block container">
    <div class="section-heading"><div><p class="eyebrow">05 / THE TASK COLLECTION</p><h2>Tasks and cases</h2></div><p class="section-description">The paper reports scores on 80 computational tasks and 630 cases, covering prescribed PDEs, fluid mechanics, and fixed-problem tasks.</p></div>
    <div class="task-summary"><div><strong>13</strong><span>Prescribed PDEs</span></div><div><strong>43</strong><span>Fluid mechanics</span></div><div><strong>24</strong><span>Fixed problems</span></div><a :href="asset('data/task-results.csv')" download>Download task results ↓</a></div>
    <div class="chart-toolbar task-toolbar"><label class="search-field"><span class="sr-only">Search tasks</span><span aria-hidden="true">⌕</span><input v-model="query" type="search" placeholder="Search tasks, e.g. heat conduction" /></label><SelectMenu v-model="family" :options="familyOptions" label="Filter task family" /><span class="result-count" aria-live="polite">{{ filtered.length }} tasks</span></div>
    <div class="table-scroll"><table class="result-table task-table"><caption class="sr-only">Computational task collection and case counts</caption><thead><tr><th scope="col">Task</th><th scope="col">Group</th><th scope="col">Cases</th><th scope="col">Public</th><th scope="col">Held-out</th></tr></thead><tbody><tr v-for="task in visible" :key="task.slug"><th scope="row" :title="task.title">{{ taskName(task) }}<small>{{ task.slug }}</small></th><td><span class="family-tag" :class="task.family">{{ familyNames[task.family] }}</span></td><td>{{ task.cases }}</td><td>{{ task.publicCases }}</td><td>{{ task.heldoutCases }}</td></tr></tbody></table><p v-if="!filtered.length" class="empty-state" role="status">No tasks match your search. <button type="button" @click="query = ''; family = 'all'">Clear filters</button></p></div>
    <div class="table-bottom"><span>Showing {{ visible.length }} of {{ filtered.length }} tasks · formal computational cases only</span><button v-if="visible.length < filtered.length" class="button button-outline" type="button" @click="limit += 15">Show more tasks +</button></div>
    <p class="source-note">The other 2 tasks check benchmark infrastructure.</p>
  </section>
</template>
