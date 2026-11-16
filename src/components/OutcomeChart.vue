<script setup lang="ts">
import { computed, ref } from "vue";

import { benchmarkRows, benchmarkSummary, outcomes } from "../data/benchmark";
import type { BenchmarkRow } from "../data/benchmark";

const sortMode = ref("paper");
const sortedRows = computed(() => {
  if (sortMode.value === "score") {
    return [...benchmarkRows].sort((a, b) => b.values.full - a.values.full);
  }
  return benchmarkRows;
});
const chart = { left: 202, right: 960, top: 8, rowHeight: 29, barHeight: 19 };
const width = 1000;
const height = chart.top + sortedRows.value.length * chart.rowHeight + 28;
const ticks = [0, 20, 40, 60, 80, 100];

function segmentStart(row: BenchmarkRow, outcomeIndex: number): number {
  return outcomes
    .slice(0, outcomeIndex)
    .reduce((sum, outcome) => sum + row.values[outcome.key], 0);
}

</script>

<template>
  <div class="chart-shell">
    <div class="chart-toolbar">
      <div class="chart-note"><span class="live-dot"></span> {{ benchmarkRows.length }} models <span class="note-divider">·</span> {{ benchmarkSummary.caseCount.toLocaleString("en-US") }} evaluated cases</div>
      <label class="sort-control">
        <span>Order by</span>
        <select v-model="sortMode" aria-label="Order models by">
          <option value="paper">Paper order</option>
          <option value="score">Full credit</option>
        </select>
      </label>
    </div>
    <div class="chart-scroll">
      <svg class="outcome-chart" :viewBox="`0 0 ${width} ${height}`" role="img" aria-labelledby="chart-title chart-description">
        <title id="chart-title">Benchmark case outcomes by model</title>
        <desc id="chart-description">Stacked bars show the share of cases receiving full credit, partial credit, scoring rejection, output failure, or execution failure.</desc>
        <g v-for="tick in ticks" :key="tick">
          <line :x1="chart.left + (chart.right - chart.left) * tick / 100" :x2="chart.left + (chart.right - chart.left) * tick / 100" y1="0" :y2="height - 40" class="chart-gridline" />
          <text :x="chart.left + (chart.right - chart.left) * tick / 100" :y="height - 18" class="chart-tick" text-anchor="middle">{{ tick }}</text>
        </g>
        <g v-for="(row, index) in sortedRows" :key="row.model" class="chart-row">
          <text :x="chart.left - 14" :y="chart.top + index * chart.rowHeight + 18" class="chart-label" text-anchor="end">{{ row.model }}</text>
          <rect v-for="(outcome, outcomeIndex) in outcomes" :key="outcome.key" :x="chart.left + (chart.right - chart.left) * segmentStart(row, outcomeIndex) / 100" :y="chart.top + index * chart.rowHeight" :width="(chart.right - chart.left) * row.values[outcome.key] / 100" :height="chart.barHeight" :fill="outcome.color" class="chart-segment" />
        </g>
        <text :x="(chart.left + chart.right) / 2" :y="height - 1" class="chart-axis-title" text-anchor="middle">Share of evaluated cases (%)</text>
      </svg>
    </div>
      <ul class="chart-legend" aria-label="Outcome categories">
        <li v-for="outcome in outcomes" :key="outcome.key" class="legend-item"><i :style="{ backgroundColor: outcome.color }" aria-hidden="true"></i>{{ outcome.label }}</li>
      </ul>
      <table class="sr-only">
        <caption>Benchmark case outcomes by model, in percent</caption>
        <thead>
          <tr>
            <th scope="col">Model</th>
            <th v-for="outcome in outcomes" :key="outcome.key" scope="col">{{ outcome.label }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in sortedRows" :key="row.model">
            <th scope="row">{{ row.model }}</th>
            <td v-for="outcome in outcomes" :key="outcome.key">{{ row.values[outcome.key] }}%</td>
          </tr>
        </tbody>
      </table>
    <div class="chart-caption"><span>FIG. 01</span> Distribution of evaluation outcomes across the benchmark suite.</div>
  </div>
</template>
