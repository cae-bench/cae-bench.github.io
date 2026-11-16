<script setup lang="ts">
import SectionEyebrow from "./atom/SectionEyebrow.vue";
const dimensions = [
  { number: "01", title: "Task completion", description: "Can a model produce a valid, complete engineering deliverable?" },
  { number: "02", title: "Scoring reliability", description: "How consistently can its work be evaluated against explicit criteria?" },
  { number: "03", title: "Execution robustness", description: "Where do submissions fail across parsing, validation, and execution?" },
];
</script>

<template>
  <section id="method" class="method-section section-block">
    <SectionEyebrow>HOW WE EVALUATE</SectionEyebrow>
    <div class="method-heading">
      <h2>From prompt<br />to proof.</h2>
      <p>A transparent evaluation pipeline designed to capture the practical challenges of computer-aided engineering.</p>
    </div>
    <div class="dimension-grid">
      <article v-for="item in dimensions" :key="item.number" class="dimension-card">
        <span>{{ item.number }}</span>
        <h3>{{ item.title }}</h3>
        <p>{{ item.description }}</p>
        <div class="dimension-arrow" aria-hidden="true">↗</div>
      </article>
    </div>
    <ol class="pipeline" aria-label="Evaluation steps">
      <li class="pipeline-step"><span>01</span><b>Problem</b></li>
      <li class="pipeline-step"><span>02</span><b>Model response</b></li>
      <li class="pipeline-step"><span>03</span><b>Validation</b></li>
      <li class="pipeline-step"><span>04</span><b>Score</b></li>
    </ol>
  </section>
</template>
