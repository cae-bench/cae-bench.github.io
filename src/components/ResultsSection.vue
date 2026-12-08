<script setup lang="ts">
import { computed, ref } from "vue";
import SelectMenu from "./atom/SelectMenu.vue";
import type { BenchmarkData, Metric } from "../data/benchmark";
import { asset, metrics } from "../data/benchmark";
import { cost, providerColor, providerName, rankModels, score } from "../lib/charts";
const props = defineProps<{ data: BenchmarkData }>();
const metric = ref<Metric>("varying");
const allSettings = ref(false);
const provider = ref("all");
const query = ref("");
const order = ref("score");
const view = ref("chart");
const providers = computed(() => [...new Set(props.data.representatives.map((row) => row.provider))]);
const providerOptions = computed(() => [{ value: "all", label: "All providers" }, ...providers.value.map((value) => ({ value, label: providerName(value) }))]);
const orderOptions = [{ value: "score", label: "Score ↓" }, { value: "paper", label: "Paper order" }];
const rows = computed(() => rankModels(allSettings.value ? props.data.configurations : props.data.representatives, metric.value, provider.value, query.value, order.value === "paper"));
const currentMetric = computed(() => metrics.find((item) => item.key === metric.value));
</script>
<template>
  <section id="results" class="section-block container">
    <div class="section-heading"><div><p class="eyebrow">01 / MODEL COMPARISON</p><h2>Model comparison</h2></div><p class="section-description">All models perform better on prescribed-PDE tasks than on fluid-mechanics tasks.</p></div>
    <div class="chart-panel">
      <div class="panel-heading"><div><p class="chart-kicker">MODEL PERFORMANCE</p><h3>Model scores</h3></div><a class="download-link" :href="asset('data/model-results.csv')" download>Download CSV ↓</a></div>
      <fieldset class="metric-tabs"><legend class="sr-only">Task group</legend><button v-for="item in metrics" :key="item.key" type="button" :aria-pressed="metric === item.key" @click="metric = item.key">{{ item.label }}<span>{{ item.count }}</span></button></fieldset>
      <div class="chart-toolbar">
        <div class="toolbar-fields"><label class="search-field"><span class="sr-only">Search models</span><span aria-hidden="true">⌕</span><input v-model="query" type="search" placeholder="Search models" /></label><SelectMenu v-model="provider" :options="providerOptions" label="Filter provider" /><label class="check-control"><input v-model="allSettings" type="checkbox" />All {{ data.configurations.length }} settings</label></div>
        <div class="view-controls"><SelectMenu v-model="order" :options="orderOptions" label="Order models" align="right" /><fieldset class="segmented"><legend class="sr-only">Results view</legend><button type="button" :aria-pressed="view === 'chart'" @click="view = 'chart'">Chart</button><button type="button" :aria-pressed="view === 'table'" @click="view = 'table'">Table</button></fieldset></div>
      </div>
      <p v-if="!rows.length" class="empty-state" role="status">No models match your filters. <button type="button" @click="query = ''; provider = 'all'">Clear filters</button></p>
      <figure v-else-if="view === 'chart'" class="leaderboard" aria-label="Mean task scores by model">
        <figcaption class="sr-only">Mean task scores by model</figcaption>
        <div class="bar-axis"><span>MODEL / REASONING EFFORT</span><div><span v-for="tick in [0,25,50,75,100]" :key="tick">{{ tick }}</span></div><span>SCORE</span></div>
        <div v-for="(row, index) in rows" :key="row.id" class="leaderboard-row" :style="{ '--bar-color': providerColor(row.provider) }">
          <div class="model-name"><span class="rank">{{ String(index + 1).padStart(2, '0') }}</span><span>{{ row.model }}<small>{{ row.effort }}<span v-if="row.coverage < 1"> · {{ Math.round(row.coverage * 80) }}/80 reports</span></small></span></div>
          <div class="score-track" role="img" :aria-label="`${row.model}, ${row.effort}: ${score(row.scores[metric])} out of 100`"><div class="score-fill" :style="{ width: `${(row.scores[metric] ?? 0) * 100}%` }"></div></div><strong class="score-value">{{ score(row.scores[metric]) }}</strong>
        </div>
      </figure>
      <div v-else class="table-scroll"><table class="result-table"><caption class="sr-only">Scores and API costs for {{ currentMetric?.label }}</caption><thead><tr><th scope="col">Model</th><th scope="col">Effort</th><th scope="col">Mean score / 100</th><th scope="col">Mean USD / task</th><th scope="col">Reports / 80</th></tr></thead><tbody><tr v-for="row in rows" :key="row.id"><th scope="row">{{ row.model }}</th><td>{{ row.effort }}</td><td>{{ score(row.scores[metric]) }}</td><td>{{ cost(row.costs[metric]) }}</td><td>{{ Math.round(row.coverage * 80) }}</td></tr></tbody></table></div>
      <div class="chart-footnote"><span>TABLE 4</span><p>Scores are on a 0–100 scale. Each task has equal weight in the average score.</p></div><details class="chart-method"><summary>Scoring and coverage <span>+</span></summary><p>We calculate the score of each task by averaging its case scores. The final score is the average of the task scores, with equal weight for each task.</p><p>Each row uses the tasks with a valid evaluation report for that model. Qwen3.8-Flash at medium has 79 reports; the other configurations have reports for all 80 tasks. A missing report is excluded.</p></details>
    </div>
  </section>
</template>
