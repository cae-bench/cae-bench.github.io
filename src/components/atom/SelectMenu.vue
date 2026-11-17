<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from "vue";

export interface SelectOption { value: string; label: string }
const props = withDefaults(defineProps<{
  modelValue: string;
  options: SelectOption[];
  label: string;
  align?: "left" | "right";
}>(), { align: "left" });
const emit = defineEmits<{ "update:modelValue": [value: string] }>();
const id = useId();
const root = ref<HTMLDivElement | null>(null);
const trigger = ref<HTMLButtonElement | null>(null);
const list = ref<HTMLDivElement | null>(null);
const opened = ref(false);
const opensUp = ref(false);
const activeIndex = ref(0);
const selectedIndex = computed(() => Math.max(0, props.options.findIndex((option) => option.value === props.modelValue)));
const selected = computed(() => props.options[selectedIndex.value]);
let typed = "";
let typedAt = 0;

function close() {
  opened.value = false;
  typed = "";
}
function open() {
  if (!props.options.length) return;
  activeIndex.value = selectedIndex.value;
  const rect = trigger.value?.getBoundingClientRect();
  const height = Math.min(props.options.length * 36 + 10, 250);
  opensUp.value = !!rect && window.innerHeight - rect.bottom < height && rect.top > window.innerHeight - rect.bottom;
  opened.value = true;
}
function choose(index: number) {
  const option = props.options[index];
  if (!option) return;
  emit("update:modelValue", option.value);
  close();
  trigger.value?.focus();
}
function outside(event: PointerEvent) {
  if (event.target instanceof Node && !root.value?.contains(event.target)) close();
}
function focusOut(event: FocusEvent) {
  if (!(event.relatedTarget instanceof Node) || !root.value?.contains(event.relatedTarget)) close();
}
function onKeydown(event: KeyboardEvent) {
  if (event.key === "Tab") { close(); return; }
  if (event.key === "Escape") { if (opened.value) event.preventDefault(); close(); return; }
  if (["ArrowDown", "ArrowUp", "Home", "End", "Enter", " "].includes(event.key)) {
    event.preventDefault();
    if (!props.options.length) return;
    if (event.key === "Enter" || event.key === " ") {
      if (opened.value) choose(activeIndex.value); else open();
    } else if (!opened.value) {
      open();
      if (event.key === "Home") activeIndex.value = 0;
      if (event.key === "End") activeIndex.value = props.options.length - 1;
    } else if (event.key === "Home") activeIndex.value = 0;
    else if (event.key === "End") activeIndex.value = props.options.length - 1;
    else activeIndex.value = (activeIndex.value + (event.key === "ArrowDown" ? 1 : -1) + props.options.length) % props.options.length;
  } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
    event.preventDefault();
    const now = Date.now();
    typed = now - typedAt < 700 ? typed + event.key.toLowerCase() : event.key.toLowerCase();
    typedAt = now;
    if (!opened.value) open();
    const match = props.options.findIndex((option) => option.label.toLowerCase().startsWith(typed));
    if (match >= 0) activeIndex.value = match;
  }
}
watch([opened, activeIndex], async () => {
  if (!opened.value) return;
  await nextTick();
  const item = list.value?.children[activeIndex.value] as HTMLElement | undefined;
  const menu = list.value;
  if (!item || !menu) return;
  if (item.offsetTop < menu.scrollTop) menu.scrollTop = item.offsetTop;
  else if (item.offsetTop + item.offsetHeight > menu.scrollTop + menu.clientHeight) menu.scrollTop = item.offsetTop + item.offsetHeight - menu.clientHeight;
});
watch(() => props.modelValue, () => { activeIndex.value = selectedIndex.value; });
watch(() => props.options, () => { if (!props.options.length) close(); activeIndex.value = selectedIndex.value; });
onMounted(() => document.addEventListener("pointerdown", outside));
onBeforeUnmount(() => document.removeEventListener("pointerdown", outside));
</script>

<template>
  <div ref="root" class="select-menu" :class="{ 'align-right': align === 'right', 'opens-up': opensUp }" @focusout="focusOut">
    <button ref="trigger" class="select-trigger" type="button" role="combobox" :aria-label="label" aria-haspopup="listbox" :aria-expanded="opened" :aria-controls="`${id}-options`" :aria-activedescendant="opened ? `${id}-option-${activeIndex}` : undefined" :disabled="!options.length" @click="opened ? close() : open()" @keydown="onKeydown">
      <span>{{ selected?.label ?? 'Select' }}</span>
      <svg viewBox="0 0 12 12" aria-hidden="true"><path d="m3 4.5 3 3 3-3" /></svg>
    </button>
    <div v-if="opened" :id="`${id}-options`" ref="list" class="select-options" role="listbox" :aria-label="label">
      <div v-for="(option,index) in options" :id="`${id}-option-${index}`" :key="option.value" role="option" tabindex="-1" :aria-selected="option.value === modelValue" :class="{ 'is-active': index === activeIndex }" @mouseenter="activeIndex = index" @click="choose(index)" @keydown.enter.prevent="choose(index)" @keydown.space.prevent="choose(index)">
        <span>{{ option.label }}</span><span class="select-check" aria-hidden="true">{{ option.value === modelValue ? '✓' : '' }}</span>
      </div>
    </div>
  </div>
</template>
