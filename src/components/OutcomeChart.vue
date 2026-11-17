<script setup lang="ts">
import { computed, ref } from "vue";
import type { ModelResult, OutcomeCounts } from "../data/benchmark";
import { outcomes } from "../data/benchmark";
defineProps<{ rows: ModelResult[] }>();
const conditional = ref(false);
const view = ref("chart");
const counts = (row: ModelResult) => conditional.value ? row.conditionalOutcomes : row.outcomes;
const percent = (count: number, total: number) => total ? count / total * 100 : 0;
function start(row: OutcomeCounts, index: number) {
  return outcomes.slice(0, index).reduce((sum, outcome) => sum + row[outcome.key], 0);
}
const caption = computed(() => conditional.value ? "Held-out case outcomes on tasks where every public case received full score. Task sets differ by model. Figure 6(b)." : "Each bar shows the share of evaluated cases for one model setting. Figure 3.");
</script>
<template>
  <div class="chart-panel outcome-panel">
    <div class="panel-heading"><div><p class="chart-kicker">CASE OUTCOMES</p><h3>Case outcomes</h3></div><fieldset class="segmented"><legend class="sr-only">Outcomes view</legend><button type="button" :aria-pressed="view === 'chart'" @click="view = 'chart'">Chart</button><button type="button" :aria-pressed="view === 'table'" @click="view = 'table'">Table</button></fieldset></div>
    <fieldset class="metric-tabs compact"><legend class="sr-only">Outcome case selection</legend><button type="button" :aria-pressed="!conditional" @click="conditional = false">All computational cases</button><button type="button" :aria-pressed="conditional" @click="conditional = true">Held-out after full public score</button></fieldset>
    <ul class="chart-legend"><li v-for="outcome in outcomes" :key="outcome.key"><i :style="{ backgroundColor: outcome.color }"></i>{{ outcome.label }}</li></ul>
    <div v-if="view === 'chart'" class="chart-scroll"><svg class="data-svg" :viewBox="`0 0 960 ${rows.length * 33 + 60}`" role="img" aria-labelledby="outcome-title outcome-desc"><title id="outcome-title">Distribution of case outcomes</title><desc id="outcome-desc">Five mutually exclusive categories sum to 100 percent. N shows the actual number of cases in each model’s selected set. Exact counts are available in table view.</desc>
      <g v-for="tick in [0,25,50,75,100]" :key="tick"><line :x1="208 + tick * 6.2" :x2="208 + tick * 6.2" y1="8" :y2="rows.length * 33 + 16" class="gridline" /><text :x="208 + tick * 6.2" :y="rows.length * 33 + 38" text-anchor="middle" class="tick-label">{{ tick }}%</text></g>
      <g v-for="(row,index) in rows" :key="row.id"><text x="194" :y="index * 33 + 28" text-anchor="end" class="row-label">{{ row.model }}</text><rect v-for="(outcome,oi) in outcomes" :key="outcome.key" :x="208 + percent(start(counts(row),oi),counts(row).total) * 6.2" :y="index * 33 + 12" :width="percent(counts(row)[outcome.key],counts(row).total) * 6.2" height="22" :fill="outcome.color"><title>{{ row.model }} · {{ outcome.label }}: {{ counts(row)[outcome.key] }} / {{ counts(row).total }} cases ({{ percent(counts(row)[outcome.key],counts(row).total).toFixed(2) }}%)</title></rect><text x="848" :y="index * 33 + 28" class="tick-label">n={{ counts(row).total }}</text></g>
    </svg></div>
    <div v-else class="table-scroll"><table class="result-table"><caption class="sr-only">Counts of evaluation outcomes</caption><thead><tr><th scope="col">Model</th><th v-for="outcome in outcomes" :key="outcome.key" scope="col">{{ outcome.label }}</th><th scope="col">Total cases</th></tr></thead><tbody><tr v-for="row in rows" :key="row.id"><th scope="row">{{ row.model }}</th><td v-for="outcome in outcomes" :key="outcome.key">{{ counts(row)[outcome.key] }}</td><td>{{ counts(row).total }}</td></tr></tbody></table></div>
    <div class="chart-footnote"><span>CASE COUNTS</span><p>{{ caption }}</p></div>
  </div>
</template>
