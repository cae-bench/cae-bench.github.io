<script setup lang="ts">
import { asset, paperUrl } from "../data/benchmark";
import SiteWordmark from "./atom/SiteWordmark.vue";
</script>
<template><footer class="site-footer container"><div><a class="wordmark" :href="asset('')"><SiteWordmark /></a><p>A benchmark for reusable CAE solver development.</p></div><div class="footer-meta"><a :href="paperUrl" target="_blank" rel="noopener noreferrer">Source: the paper & accompanying records ↗</a><a href="#top">Back to top ↑</a></div></footer></template>
