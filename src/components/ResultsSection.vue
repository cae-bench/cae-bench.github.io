<script setup lang="ts">
import SectionEyebrow from "./atom/SectionEyebrow.vue";
import OutcomeChart from "./OutcomeChart.vue";
</script>

<template>
  <section id="results" class="results-section section-block">
    <div class="section-heading">
      <div>
        <SectionEyebrow>THE FINDINGS</SectionEyebrow>
        <h2>Performance is more<br class="desktop-break" /> than a single score.</h2>
      </div>
      <p class="section-description">
        A closer look at what happens across every evaluated case—from full-credit solutions to
        failures that a headline score can hide.
      </p>
    </div>
    <div class="chart-card">
      <div class="chart-card-heading">
        <div>
          <span class="chart-index">FIGURE 01 <span>·</span> OUTCOME DISTRIBUTION</span>
          <h3>What happens when models take the test?</h3>
        </div>
        <span class="placeholder-badge"><i></i> Illustrative data</span>
      </div>
      <OutcomeChart />
      <div class="chart-footnote">
        <span>NOTE</span>
        <p>All names and values are placeholders for layout demonstration. Replace with verified results from the paper before publication.</p>
      </div>
    </div>
    <div class="takeaway-row">
      <div class="takeaway-label">READING THE CHART</div>
      <p>
        Success and failure are not mutually simple. A model may produce a plausible answer that
        still fails scoring, output validation, or execution. This breakdown makes those distinctions
        visible.
      </p>
      <a href="#method" aria-label="Read the evaluation method">↓</a>
    </div>
  </section>
</template>
