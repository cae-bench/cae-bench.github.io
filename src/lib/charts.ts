import type { Metric, ModelResult, Task } from "../data/benchmark";

export function score(value: number | null | undefined, digits = 2): string {
  return value == null || !Number.isFinite(value) ? "—" : (value * 100).toFixed(digits);
}
export function cost(value: number | null | undefined): string {
  if (value == null || !Number.isFinite(value)) return "—";
  return `$${value.toFixed(value < 0.1 ? 4 : 3)}`;
}
export function providerColor(provider: string): string {
  const colors: Record<string, string> = {
    openai: "#27745d",
    google: "#668ba2",
    gemini: "#668ba2",
    deepseek: "#bc8554",
    qwen: "#9a769a",
    kimi: "#5d8b85",
    moonshot: "#5d8b85",
    zhipu: "#89905d",
    glm: "#89905d",
  };
  return colors[provider.toLowerCase()] ?? "#74818a";
}
export function rankModels(
  rows: ModelResult[],
  metric: Metric,
  provider = "all",
  query = "",
  paperOrder = false,
): ModelResult[] {
  const filtered = rows.filter(
    (row) =>
      (provider === "all" || row.provider === provider) &&
      `${row.model} ${row.effort}`.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return paperOrder
    ? filtered
    : filtered.sort((a, b) => (b.scores[metric] ?? -1) - (a.scores[metric] ?? -1));
}
export function filterTasks(tasks: Task[], family = "all", query = ""): Task[] {
  const search = query
    .trim()
    .toLowerCase()
    .replace(/[-_\s]+/g, " ");
  return tasks.filter(
    (task) =>
      (family === "all" || task.family === family) &&
      `${task.title} ${task.slug}`
        .toLowerCase()
        .replace(/[-_\s]+/g, " ")
        .includes(search),
  );
}
export function logPosition(value: number, left: number, width: number): number {
  return left + ((Math.log10(Math.max(value, 0.001)) + 3) / 4) * width;
}

export function taskName(task: Task): string {
  const tokens: Record<string, string> = {
    "1d": "1D",
    "2d": "2D",
    "3d": "3D",
    rans: "RANS",
    kdv: "KdV",
    pde: "PDE",
    sph: "SPH",
    dns: "DNS",
    lbm: "LBM",
  };
  return task.slug
    .replace(/^cc-/, "")
    .split("-")
    .map((word) => tokens[word] ?? word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function providerName(provider: string): string {
  const names: Record<string, string> = {
    openai: "OpenAI",
    gemini: "Google",
    deepseek: "DeepSeek",
    kimi: "Moonshot",
    qwen: "Qwen",
    glm: "Zhipu",
  };
  return names[provider] ?? provider;
}
