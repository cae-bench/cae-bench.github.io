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
    <a v-if="example" class="hero-insight" href="#results" aria-label="Explore the comparison between fixed problems and varying physical inputs">
      <div class="insight-top"><span>MODEL COMPARISON</span><span aria-hidden="true">↗</span></div>

      <div class="hero-chart">
        <div class="hero-bar-row"><div><span>Fixed problems (24)</span><strong>{{ score(example.scores.fixed, 0) }}<small>/100</small></strong></div><div class="hero-track"><span class="hero-fill light" :style="{ width: `${(example.scores.fixed ?? 0) * 100}%` }"></span></div></div>
        <div class="hero-bar-row"><div><span>Varying physical inputs (56)</span><strong>{{ score(example.scores.varying) }}<small>/100</small></strong></div><div class="hero-track"><span class="hero-fill" :style="{ width: `${(example.scores.varying ?? 0) * 100}%` }"></span></div></div>
      </div>
      <div class="insight-bottom"><span>GPT-6.1 Sol · medium effort</span><span>Mean task score</span></div>
      <p class="insight-note">Each task has equal weight in the average score.</p>
    </a>
  </section>
</template>
