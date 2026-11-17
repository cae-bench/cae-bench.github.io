<script setup lang="ts">
import { asset, repositoryUrl } from "../data/benchmark";
</script>
<template>
  <section id="method" class="method-section tinted-section"><div class="container section-block">
    <div class="section-heading"><div><p class="eyebrow">04 / THE EVALUATION</p><h2>Evaluation protocol</h2></div><p class="section-description">In CAE-Bench, an agent receives a task specification, an input/output contract, and public cases.</p></div>
    <ol class="method-steps">
      <li><span class="step-number">01</span><h3>Develop with public cases</h3><p>The example outputs have the required format, but their values are random.</p><span class="step-meta">30–120 minutes of development</span></li>
      <li><span class="step-number">02</span><h3>Fix the submitted solver</h3><p>The submitted AI-developed CAE solver is fixed after the development phase. The agent cannot revise the solver during the evaluation phase.</p><span class="step-meta">A reusable solve.py entry point</span></li>
      <li><span class="step-number">03</span><h3>Evaluate on unseen inputs</h3><p>A separate evaluator runs that solver on the task's cases, including held-out inputs, and scores its numerical outputs against reference solutions.</p><span class="step-meta">No network access during evaluation</span></li>
    </ol>
    <div class="method-bottom"><a class="inline-link" :href="repositoryUrl" target="_blank" rel="noopener noreferrer">Explore the benchmark ↗</a></div>
    <details class="figure-disclosure"><summary>View the paper’s evaluation protocol and input examples <span>+</span></summary><div class="original-figures"><figure><a :href="asset('figures/evaluation_protocol.pdf')" target="_blank" rel="noopener noreferrer"><img :src="asset('figures/evaluation_protocol.png')" alt="Paper Figure 1: development, fixed submission, isolated execution, validation, and numerical scoring." loading="lazy" width="2400" height="1200" /></a><figcaption>Figure 1 · Evaluation protocol. Open the original PDF ↗</figcaption></figure><figure><a :href="asset('figures/case_variation.pdf')" target="_blank" rel="noopener noreferrer"><img :src="asset('figures/case_variation.png')" alt="Paper Figure 2: changing boundary-temperature profiles and generalized-Newtonian material responses across cases." loading="lazy" width="2400" height="1200" /></a><figcaption>Figure 2 · Physical inputs vary across cases. Open the original PDF ↗</figcaption></figure></div></details>
  </div></section>
</template>
