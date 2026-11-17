<script setup lang="ts">
import { ref } from "vue";
import { asset, paperUrl, repositoryUrl } from "../data/benchmark";
import SiteWordmark from "./atom/SiteWordmark.vue";
const menuOpen = ref(false);
const menuButton = ref<HTMLButtonElement | null>(null);
function closeMenu() {
  menuOpen.value = false;
  menuButton.value?.focus();
}
</script>
<template>
  <header class="site-header">
    <div class="container header-inner">
      <a class="wordmark" :href="asset('')" aria-label="CAE-Bench home"><SiteWordmark /></a>
      <button ref="menuButton" class="menu-toggle" type="button" :aria-expanded="menuOpen" aria-controls="navigation" @click="menuOpen = !menuOpen">{{ menuOpen ? "Close −" : "Menu +" }}</button>
      <nav id="navigation" :class="{ 'is-open': menuOpen }" aria-label="Main navigation" @click="menuOpen = false" @keydown.esc.prevent="closeMenu">
        <a href="#results">Results</a><a href="#generalization">Generalization</a><a href="#method">Method</a><a href="#tasks">Tasks</a>
      </nav>
      <div class="header-resources"><a :href="repositoryUrl" target="_blank" rel="noopener noreferrer">GitHub ↗</a><a :href="paperUrl" target="_blank" rel="noopener noreferrer">Read the paper ↗</a></div>
    </div>
  </header>
</template>
