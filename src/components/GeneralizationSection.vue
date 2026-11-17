<script setup lang="ts">
import { computed, ref } from "vue";
import type { ModelResult } from "../data/benchmark";
import { asset } from "../data/benchmark";
import { score } from "../lib/charts";
import OutcomeChart from "./OutcomeChart.vue";
const props = defineProps<{ rows: ModelResult[] }>();
const conditional = ref(false);
const view = ref("chart");
const selected = ref<string | null>(null);
const active = computed(() => props.rows.find((row) => row.id === selected.value));
const left = 208;
const plotWidth = 620;
const x = (value: number | null) => left + (value ?? 0) * plotWidth;
const publicValue = (row: ModelResult) => conditional.value ? (row.fullPublicTasks.length ? 1 : null) : row.publicScore;
const heldoutValue = (row: ModelResult) => conditional.value ? row.conditionalHeldoutScore : row.heldoutScore;
</script>
<template>
  <section id="generalization" class="tinted-section"><div class="container section-block">
    <div class="section-heading"><div><p class="eyebrow">02 / GENERALIZATION</p><h2>Generalization performance</h2></div><p class="section-description">All models achieve lower scores on held-out cases than on public cases.</p></div>
    <div class="chart-panel">
      <div class="panel-heading"><div><p class="chart-kicker">PUBLIC VS. HELD-OUT SCORES</p><h3>Public and held-out performance</h3></div><fieldset class="segmented"><legend class="sr-only">Generalization view</legend><button type="button" :aria-pressed="view === 'chart'" @click="view = 'chart'">Chart</button><button type="button" :aria-pressed="view === 'table'" @click="view = 'table'">Table</button></fieldset></div>
      <div class="chart-toolbar"><fieldset class="metric-tabs compact"><legend class="sr-only">Generalization task selection</legend><button type="button" :aria-pressed="!conditional" @click="conditional = false">All paired tasks</button><button type="button" :aria-pressed="conditional" @click="conditional = true">After full public score</button></fieldset><div class="inline-legend"><span><i class="legend-ring"></i>Public</span><span><i class="legend-dot"></i>Held-out</span></div></div>
      <div v-if="view === 'chart'" class="chart-scroll"><svg class="data-svg dumbbell-chart" :viewBox="`0 0 900 ${props.rows.length * 34 + 60}`" role="img" aria-labelledby="generalization-title generalization-desc"><title id="generalization-title">Public and held-out task scores by model</title><desc id="generalization-desc">Each row connects the mean public score and the mean held-out score. Both use equal task weights. See the table view for exact values.</desc>
        <g v-for="tick in [0,25,50,75,100]" :key="tick"><line :x1="x(tick / 100)" :x2="x(tick / 100)" y1="18" :y2="rows.length * 34 + 10" class="gridline" /><text :x="x(tick / 100)" :y="rows.length * 34 + 35" text-anchor="middle" class="tick-label">{{ tick }}</text></g>
        <!-- biome-ignore lint/a11y/useSemanticElements: SVG rows cannot contain native HTML buttons; this focusable group provides equivalent keyboard behavior. -->
        <g v-for="(row,index) in rows" :key="row.id" class="interactive-svg-row" tabindex="0" role="button" :aria-label="`${row.model}: public ${score(publicValue(row))}, held-out ${score(heldoutValue(row))}${conditional ? `, ${row.fullPublicTasks.length} qualifying tasks` : ''}`" @focus="selected = row.id" @blur="selected = null" @mouseenter="selected = row.id" @mouseleave="selected = null" @click="selected = row.id" @keydown.enter.prevent="selected = row.id" @keydown.space.prevent="selected = row.id">
          <rect x="0" :y="index * 34 + 15" width="890" height="33" :fill="selected === row.id ? '#f2f5ef' : 'transparent'" />
          <text :x="left - 15" :y="index * 34 + 36" text-anchor="end" class="row-label">{{ row.model }}</text>
          <line :x1="x(heldoutValue(row))" :x2="x(publicValue(row))" :y1="index * 34 + 31" :y2="index * 34 + 31" stroke="#c4d0c8" stroke-width="3" />
          <circle :cx="x(publicValue(row))" :cy="index * 34 + 31" r="5" fill="white" stroke="#bd8559" stroke-width="2" /><circle :cx="x(heldoutValue(row))" :cy="index * 34 + 31" r="5" fill="#27745d" />
        </g><text :x="left + plotWidth / 2" :y="rows.length * 34 + 57" text-anchor="middle" class="axis-label">Mean task score (0–100)</text>
      </svg></div>
      <div v-else class="table-scroll"><table class="result-table"><caption class="sr-only">Public and held-out scores</caption><thead><tr><th scope="col">Model</th><th scope="col">Public</th><th scope="col">Held-out</th><th v-if="conditional" scope="col">Qualifying tasks</th></tr></thead><tbody><tr v-for="row in rows" :key="row.id"><th scope="row">{{ row.model }}</th><td>{{ score(publicValue(row)) }}</td><td>{{ score(heldoutValue(row)) }}</td><td v-if="conditional">{{ row.fullPublicTasks.length }}</td></tr></tbody></table></div>
      <div class="chart-detail" aria-live="polite"><template v-if="active"><strong>{{ active.model }}</strong><span>Public <b>{{ score(publicValue(active)) }}</b></span><span>Held-out <b>{{ score(heldoutValue(active)) }}</b></span><span v-if="conditional">{{ active.fullPublicTasks.length }} qualifying tasks</span></template><span v-else>Hover or focus a row for scores.</span></div>
      <div class="chart-footnote"><span>METHOD</span><p v-if="!conditional">45 tasks with public and held-out cases. Each task has equal weight. Figure 6(a).</p><p v-else>Paired tasks with full score on every public case. Task sets differ by model. Table 8.</p></div>
    </div>
    <div class="finding-line"><span class="finding-number">GPT-6.1 SOL</span><p>GPT-6.1 Sol achieves 52.21 on public cases but only 42.00 on held-out cases.</p><a :href="asset('figures/heldout_reliability.pdf')" target="_blank" rel="noopener noreferrer" aria-label="Open the original generalization figure">↗</a></div>
    <OutcomeChart :rows="rows" />
  </div></section>
</template>
