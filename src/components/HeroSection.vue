<script setup lang="ts">
import { computed } from "vue";
import type { BenchmarkData } from "../data/benchmark";
import { paperUrl } from "../data/benchmark";
import { score } from "../lib/charts";
const props = defineProps<{ data: BenchmarkData }>();
const example = computed(() => props.data.representatives.find((row) => row.id === "gpt-6.1-sol--medium"));
</script>
<template>
  <section class="hero container">
    <div class="hero-copy">
      <p class="eyebrow"><span class="status-dot"></span> CAE-BENCH <span class="eyebrow-separator">/</span> RESEARCH & DATA</p>
      <h1>Reusable CAE<br /><em>solver development.</em></h1>
      <p class="hero-lede">A benchmark for AI agents that build reusable engineering simulation solvers.</p>

      <div class="hero-actions"><a class="button button-primary" href="#results">Explore the results <span aria-hidden="true">↓</span></a><a class="inline-link" :href="paperUrl" target="_blank" rel="noopener noreferrer">Read the paper ↗</a></div>
      <p class="hero-publication">arXiv:2611.21273 <span>·</span> November 2026 <span>·</span> RC7</p>
    </div>
    <article v-if="example" class="hero-insight" aria-labelledby="hero-insight-title">
      <div class="insight-top"><span>AI SOLVER PERFORMANCE</span></div>
      <h2 id="hero-insight-title" class="insight-title">Limited generalization<br />performance.</h2>
      <p class="insight-score-label">Mean task score <span>/ 100</span></p>

      <div id="hero-insight-scores" class="hero-chart">
        <div class="hero-bar-row"><div><span>Fixed problems</span><strong>{{ score(example.scores.fixed, 0) }}<small>/100</small></strong></div><div class="hero-track"><span class="hero-fill light" :style="{ width: `${(example.scores.fixed ?? 0) * 100}%` }"></span></div></div>
        <div class="hero-bar-row hero-bar-row-limited"><div><span>Varying physical inputs</span><strong><span class="score-only">Only</span>{{ score(example.scores.varying) }}<small>/100</small></strong></div><div class="hero-track"><span class="hero-fill" :style="{ width: `${(example.scores.varying ?? 0) * 100}%` }"></span></div></div>
      </div>
      <div id="hero-insight-model" class="insight-bottom"><span>GPT-6.1 Sol · medium effort</span></div>
    </article>
  </section>
</template>
