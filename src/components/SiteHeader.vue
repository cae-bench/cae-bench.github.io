<script setup lang="ts">
import SiteWordmark from "./atom/SiteWordmark.vue";
</script>

<template>
  <header class="site-header">
    <a class="wordmark" href="#top" aria-label="CAE Benchmark home"><SiteWordmark /></a>
    <nav aria-label="Main navigation">
      <a href="#results">Results</a>
      <a href="#method">Method</a>
      <a href="#paper">Paper</a>
    </nav>
    <a class="header-link" href="#paper">Explore the study <span aria-hidden="true">↗</span></a>
  </header>
</template>
