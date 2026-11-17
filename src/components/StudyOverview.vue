<script setup lang="ts">
import type { BenchmarkData } from "../data/benchmark";
defineProps<{ metadata: BenchmarkData["metadata"] }>();
</script>
<template>
  <section class="study-band" aria-label="Study at a glance"><div class="container study-inner">
    <dl class="study-stat"><dt>Computational tasks</dt><dd>{{ metadata.computationalTasks }}</dd></dl>
    <dl class="study-stat"><dt>AI models</dt><dd>{{ metadata.modelCount }}</dd></dl>
    <dl class="study-stat"><dt>Reasoning configurations</dt><dd>{{ metadata.configurationCount }}</dd></dl>
    <dl class="study-stat"><dt>Computational test cases</dt><dd>{{ metadata.caseCount }}</dd></dl>
  </div></section>
</template>
