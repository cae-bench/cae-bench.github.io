<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type { Metric, ModelResult } from "../data/benchmark";
import { cost, logPosition, providerColor, score } from "../lib/charts";
const props = defineProps<{ rows: ModelResult[] }>();
const metric = ref<Metric>("varying");
type Plot = "effort" | "cost";
const hovered = ref<{ plot: Plot; id: string } | null>(null);
const focusedId = ref<string | null>(null);
const active = computed(() => props.rows.find((row) => row.id === (hovered.value?.id ?? focusedId.value)));
const isHovered = (plot: Plot, id: string) => hovered.value?.plot === plot && hovered.value.id === id;
function clearHover(plot: Plot) { if (hovered.value?.plot === plot) hovered.value = null; }
function withinPlot(event: MouseEvent, plot: Plot) {
  const svg = event.currentTarget as SVGSVGElement;
  const rect = svg.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const scale = Math.min(rect.width / 530, rect.height / 360);
  const offsetX = (rect.width - 530 * scale) / 2;
  const offsetY = (rect.height - 360 * scale) / 2;
  const px = (event.clientX - rect.left - offsetX) / scale;
  const py = (event.clientY - rect.top - offsetY) / scale;
  if (px < 60 || px > 485 || py < 48 || py > 288) clearHover(plot);
}
function focusPoint(event: FocusEvent, id: string) {
  const point = event.target as SVGElement;
  focusedId.value = point.matches(":focus-visible") ? id : null;
}
watch(metric, () => { hovered.value = null; focusedId.value = null; });
const efforts = ["none", "low", "medium", "high", "xhigh", "max"];
const series = computed(() => ["GPT-5.6 Luna", "GPT-6 Luna"].map((name) => ({ name, color: name === "GPT-6 Luna" ? "#27745d" : "#688ba4", rows: efforts.map((effort) => props.rows.find((row) => row.model === name && row.effort === effort)).filter((row): row is ModelResult => !!row) })));
const x = (index: number) => 63 + index * 82;
const y = (value: number | null) => 288 - (value ?? 0) * 240;
const points = (rows: ModelResult[]) => rows.map((row,index) => `${x(index)},${y(row.scores[metric.value])}`).join(" ");
const dots = computed(() => props.rows.filter((row) => (row.costs[metric.value] ?? 0) > 0 && row.scores[metric.value] != null));
</script>
<template>
  <section id="efficiency" class="section-block container">
    <div class="section-heading"><div><p class="eyebrow">03 / REASONING & COST</p><h2>Reasoning effort and API cost</h2></div><p class="section-description">The highest effort does not imply a higher score.</p></div>
    <div class="section-controls"><fieldset class="metric-tabs compact"><legend class="sr-only">Efficiency task group</legend><button type="button" :aria-pressed="metric === 'varying'" @click="metric = 'varying'">Varying physical inputs</button><button type="button" :aria-pressed="metric === 'fixed'" @click="metric = 'fixed'">Fixed problems</button></fieldset><span>Scores 0–100 · mean recorded API cost in USD/task</span></div>
    <div class="two-charts">
      <div class="chart-panel"><div class="panel-heading"><div><p class="chart-kicker">REASONING EFFORT</p><h3>Reasoning-effort comparison</h3></div></div>
        <svg class="data-svg compact-svg" viewBox="0 0 530 360" role="img" aria-labelledby="effort-title effort-desc" @mouseleave="clearHover('effort')" @mousemove="withinPlot($event, 'effort')"><title id="effort-title">Scores across six reasoning-effort settings</title><desc id="effort-desc">Line chart comparing GPT-5.6 Luna and GPT-6 Luna from none to max. The vertical axis spans 0 to 100. Each point is focusable for exact scores.</desc>
          <g v-for="tick in [0,25,50,75,100]" :key="tick"><line x1="60" x2="485" :y1="y(tick/100)" :y2="y(tick/100)" class="gridline" /><text x="46" :y="y(tick/100)+4" text-anchor="end" class="tick-label">{{ tick }}</text></g>
          <g v-for="(effort,index) in efforts" :key="effort"><text :x="x(index)" y="315" text-anchor="middle" class="tick-label">{{ effort }}</text></g>
          <g v-for="line in series" :key="line.name"><polyline :points="points(line.rows)" fill="none" :stroke="line.color" stroke-width="2.4" />
            <!-- biome-ignore lint/a11y/useSemanticElements: SVG marks cannot contain native HTML buttons; these focusable points provide keyboard activation. -->
            <circle class="chart-point" v-for="(row,index) in line.rows" :key="row.id" :cx="x(index)" :cy="y(row.scores[metric])" :r="isHovered('effort', row.id) ? 7 : 5" :fill="line.color" stroke="white" stroke-width="2" tabindex="0" role="button" :aria-label="`${row.model}, ${row.effort}: ${score(row.scores[metric])}`" @focus="focusPoint($event, row.id)" @blur="focusedId = null" @mousedown="focusedId = null" @mouseenter="hovered = { plot: 'effort', id: row.id }" @mouseleave="clearHover('effort')" @click="focusedId = row.id" @keydown.enter.prevent="focusedId = row.id" @keydown.space.prevent="focusedId = row.id"><title>{{ row.model }} · {{ row.effort }}: {{ score(row.scores[metric]) }}</title></circle></g>
          <text x="275" y="347" text-anchor="middle" class="axis-label">Reasoning effort</text>
        </svg><div class="inline-legend centered"><span v-for="line in series" :key="line.name"><i :style="{ backgroundColor: line.color }"></i>{{ line.name }}</span></div>
        <div class="chart-footnote"><span>FIG. 4</span><p>Each task has equal weight in the average score.</p></div>
      </div>
      <div class="chart-panel"><div class="panel-heading"><div><p class="chart-kicker">COST VS. PERFORMANCE</p><h3>API cost and task score</h3></div></div>
        <svg class="data-svg compact-svg" viewBox="0 0 530 360" role="img" aria-labelledby="cost-title cost-desc" @mouseleave="clearHover('cost')" @mousemove="withinPlot($event, 'cost')"><title id="cost-title">Score against recorded API cost</title><desc id="cost-desc">Scatter plot of {{ dots.length }} configurations. API cost is on a logarithmic axis from 0.001 to 10 US dollars per task. Focus a point for its model, effort, score, and cost.</desc>
          <g v-for="tick in [0,25,50,75,100]" :key="tick"><line x1="60" x2="485" :y1="y(tick/100)" :y2="y(tick/100)" class="gridline" /><text x="46" :y="y(tick/100)+4" text-anchor="end" class="tick-label">{{ tick }}</text></g>
          <g v-for="tick in [0.001,0.01,0.1,1,10]" :key="tick"><line :x1="logPosition(tick,60,425)" :x2="logPosition(tick,60,425)" y1="48" y2="288" class="gridline vertical" /><text :x="logPosition(tick,60,425)" y="315" text-anchor="middle" class="tick-label">${{ tick }}</text></g>
          <!-- biome-ignore lint/a11y/useSemanticElements: SVG marks cannot contain native HTML buttons; these focusable points provide keyboard activation. -->
          <circle class="chart-point" v-for="row in dots" :key="row.id" :cx="logPosition(row.costs[metric] ?? 0,60,425)" :cy="y(row.scores[metric])" :r="isHovered('cost', row.id) ? 7 : 5" :fill="providerColor(row.provider === 'openai' || row.provider === 'gemini' ? row.provider : 'deepseek')" fill-opacity=".8" stroke="white" stroke-width="1.3" tabindex="0" role="button" :aria-label="`${row.model}, ${row.effort}: score ${score(row.scores[metric])}, ${cost(row.costs[metric])} per task`" @focus="focusPoint($event, row.id)" @blur="focusedId = null" @mousedown="focusedId = null" @mouseenter="hovered = { plot: 'cost', id: row.id }" @mouseleave="clearHover('cost')" @click="focusedId = row.id" @keydown.enter.prevent="focusedId = row.id" @keydown.space.prevent="focusedId = row.id"><title>{{ row.model }} · {{ row.effort }}: {{ score(row.scores[metric]) }}, {{ cost(row.costs[metric]) }}/task</title></circle>
          <text x="275" y="347" text-anchor="middle" class="axis-label">Mean USD / task · logarithmic scale</text>
        </svg><div class="inline-legend centered"><span><i style="background:#27745d"></i>OpenAI</span><span><i style="background:#668ba2"></i>Google</span><span><i style="background:#bc8554"></i>Other providers</span></div>
        <div class="chart-footnote"><span>FIG. 5</span><p>Recorded API costs are in USD per task on a logarithmic scale.</p></div>
      </div>
    </div>
    <div class="chart-detail" aria-live="polite"><template v-if="active"><strong>{{ active.model }} · {{ active.effort }}</strong><span>Score <b>{{ score(active.scores[metric]) }}</b></span><span>API cost <b>{{ cost(active.costs[metric]) }}/task</b></span></template><span>Hover or focus a point for scores and costs.</span></div>
    <div class="finding-line"><span class="finding-number">GPT-6 LUNA</span><p>At max effort, the model fails to submit a solver for 17 tasks.</p><a href="#method" aria-label="Read the evaluation method">↓</a></div>
  </section>
</template>
