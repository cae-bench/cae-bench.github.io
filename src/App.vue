<script setup lang="ts">
import { onMounted, ref } from "vue";
import { asset } from "./data/benchmark";
import type { BenchmarkData } from "./data/benchmark";
import EvaluationMethod from "./components/EvaluationMethod.vue";
import HeroSection from "./components/HeroSection.vue";
import PaperSection from "./components/PaperSection.vue";
import ResultsSection from "./components/ResultsSection.vue";
import GeneralizationSection from "./components/GeneralizationSection.vue";
import ReasoningSection from "./components/ReasoningSection.vue";
import TaskExplorer from "./components/TaskExplorer.vue";
import SiteFooter from "./components/SiteFooter.vue";
import SiteHeader from "./components/SiteHeader.vue";
import StudyOverview from "./components/StudyOverview.vue";

const data = ref<BenchmarkData | null>(null);
const loading = ref(false);
const failed = ref(false);
async function loadData() {
  if (loading.value) return;
  loading.value = true;
  failed.value = false;
  try {
    const response = await fetch(asset("data/benchmark.json"));
    if (!response.ok) throw new Error("Data unavailable");
    const result = await response.json();
    if (!result.metadata || !Array.isArray(result.representatives) || !Array.isArray(result.tasks)) throw new Error("Invalid data");
    data.value = result;
  } catch {
    failed.value = true;
  } finally {
    loading.value = false;
  }
}
onMounted(loadData);
</script>

<template>
  <a class="skip-link" href="#main">Skip to content</a>
  <SiteHeader id="top" />
  <main id="main">
    <template v-if="data">
      <HeroSection :data="data" />
      <StudyOverview :metadata="data.metadata" />
      <ResultsSection :data="data" />
      <GeneralizationSection :rows="data.representatives" />
      <ReasoningSection :rows="data.configurations" />
      <EvaluationMethod />
      <TaskExplorer :tasks="data.tasks" />
    </template>
    <section v-else class="load-state container" aria-live="polite" :aria-busy="loading">
      <span class="eyebrow">CAE-BENCH / RESEARCH DATA</span>
      <h1>{{ failed ? "The data could not be loaded." : "Opening the research." }}</h1>
      <p v-if="failed">Please check your connection and try again. The paper is also available on arXiv.</p>
      <p v-else>Loading the recorded experiments and task collection.</p>
      <button v-if="failed" class="button button-primary" type="button" @click="loadData">Try again ↻</button>
    </section>
    <PaperSection />
  </main>
  <SiteFooter />
</template>
