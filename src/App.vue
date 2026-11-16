<script setup lang="ts">
import EvaluationMethod from "./components/EvaluationMethod.vue";
import HeroSection from "./components/HeroSection.vue";
import PaperSection from "./components/PaperSection.vue";
import ResultsSection from "./components/ResultsSection.vue";
import SiteFooter from "./components/SiteFooter.vue";
import SiteHeader from "./components/SiteHeader.vue";
import StudyOverview from "./components/StudyOverview.vue";
</script>

<template>
  <div class="page-shell">
    <SiteHeader />
    <main id="top">
      <HeroSection />
      <StudyOverview />
      <ResultsSection />
      <EvaluationMethod />
      <PaperSection />
    </main>
    <SiteFooter />
  </div>
</template>
