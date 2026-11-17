<script setup lang="ts">
import { nextTick, ref } from "vue";
import { asset, dataUrl, paperUrl, repositoryUrl } from "../data/benchmark";
const citation = `@misc{zhou2026caebench,
  title={CAE-Bench: Benchmarking AI Agents for Reusable CAE Solver Development},
  author={Zhiyu Zhou and Tianyou Liu and Xinping Yang and Yiyao Liu and Jiayi Dong and Yihan Lin and Haokai Ye and Yifan Lu and Zeyu Dong and Yansong Li and Shengqi Zhang},
  year={2026},
  eprint={2611.21273},
  archivePrefix={arXiv},
  primaryClass={cs.AI},
  url={https://arxiv.org/abs/2611.21273}
}`;
const copyState = ref<"idle" | "copying" | "copied" | "error">("idle");
const expanded = ref(false);
const citationField = ref<HTMLTextAreaElement | null>(null);
async function copyCitation() {
  if (copyState.value === "copying") return;
  copyState.value = "copying";
  try {
    if (!navigator.clipboard) throw new Error("Clipboard unavailable");
    await navigator.clipboard.writeText(citation);
    copyState.value = "copied";
  } catch {
    expanded.value = true;
    copyState.value = "error";
    await nextTick();
    citationField.value?.focus();
    citationField.value?.select();
  }
}
</script>
<template>
  <section id="paper" class="paper-section"><div class="container paper-inner">
    <div class="paper-copy"><p class="eyebrow">THE PAPER / ARXIV:2611.21273</p><h2>CAE-Bench: Benchmarking AI Agents for Reusable CAE Solver Development</h2><p class="authors">Zhiyu Zhou*, Tianyou Liu*, Xinping Yang, Yiyao Liu, Jiayi Dong, Yihan Lin, Haokai Ye, Yifan Lu, Zeyu Dong, Yansong Li†, Shengqi Zhang</p><p class="affiliations">Southern University of Science and Technology<br />Eastern Institute of Technology, Ningbo · Peking University</p><p class="author-note">* Equal contribution · † Corresponding author</p><div class="paper-actions"><a class="button button-light" :href="paperUrl" target="_blank" rel="noopener noreferrer">Read on arXiv ↗</a><button class="button button-citation" type="button" :disabled="copyState === 'copying'" @click="copyCitation">{{ copyState === 'copied' ? 'Citation copied ✓' : copyState === 'copying' ? 'Copying…' : 'Copy BibTeX' }}</button></div><p v-if="copyState === 'error'" class="copy-message" role="status">Clipboard access is unavailable. The citation below is selected for manual copying.</p></div>
    <div class="resource-list"><p class="chart-kicker">OPEN RESEARCH MATERIALS</p><a :href="repositoryUrl" target="_blank" rel="noopener noreferrer"><span><b>Benchmark code</b><small>GitHub</small></span><span>↗</span></a><a :href="dataUrl" target="_blank" rel="noopener noreferrer"><span><b>Dataset</b><small>Hugging Face</small></span><span>↗</span></a><a :href="asset('data/benchmark.json')" download><span><b>Website data</b><small>JSON</small></span><span>↓</span></a><a :href="asset('figures/all-paper-figures.zip')" download><span><b>Paper figures</b><small>6 figures · PDF / PNG</small></span><span>↓</span></a></div>
    <details class="citation-disclosure" :open="expanded" @toggle="expanded = ($event.target as HTMLDetailsElement).open"><summary>BibTeX citation <span>+</span></summary><textarea ref="citationField" :value="citation" readonly rows="10" aria-label="BibTeX citation"></textarea></details>
  </div></section>
</template>
