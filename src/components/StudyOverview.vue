<script setup lang="ts">
import { benchmarkRows, benchmarkSummary, outcomes } from "../data/benchmark";

const highlights = [
  { value: benchmarkSummary.caseCount.toLocaleString("en-US"), label: "evaluation cases" },
  { value: String(benchmarkRows.length), label: "models compared" },
  { value: String(outcomes.length), label: "outcome categories" },
];
</script>

<template>
  <section class="intro-band" aria-label="Study summary">
    <p>
      As models become more capable, benchmark scores alone tell an incomplete story. We examine
      the <em>entire path</em> from prompt to executable engineering result.
    </p>
    <div class="intro-stats">
      <div v-for="item in highlights" :key="item.label">
        <strong>{{ item.value }}</strong><span>{{ item.label }}</span>
      </div>
    </div>
  </section>
</template>
