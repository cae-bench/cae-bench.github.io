export type Metric = "varying" | "pde" | "flow" | "fixed" | "overall";
export type OutcomeKey = "full" | "partial" | "rejected" | "output" | "execution";
export type OutcomeCounts = Record<OutcomeKey, number> & { total: number };
export interface ModelResult {
  id: string;
  model: string;
  effort: string;
  provider: string;
  coverage: number;
  scores: Record<Metric, number | null>;
  costs: Record<Metric, number | null>;
  publicScore: number | null;
  heldoutScore: number | null;
  fullPublicTasks: string[];
  conditionalHeldoutScore: number | null;
  outcomes: OutcomeCounts;
  conditionalOutcomes: OutcomeCounts;
}
export interface Task {
  slug: string;
  title: string;
  family: "pde" | "flow" | "fixed";
  cases: number;
  publicCases: number;
  heldoutCases: number;
}
export interface BenchmarkData {
  metadata: {
    title: string;
    arxivId: string;
    release: string;
    sourceUpdatedAt: string;
    reportCount: number;
    modelCount: number;
    configurationCount: number;
    computationalTasks: number;
    infrastructureTasks: number;
    caseCount: number;
    publicCases: number;
    heldoutCases: number;
  };
  representatives: ModelResult[];
  configurations: ModelResult[];
  tasks: Task[];
}
export const metrics: { key: Metric; label: string; count: number }[] = [
  { key: "varying", label: "Varying physical inputs", count: 56 },
  { key: "fixed", label: "Fixed problems", count: 24 },
  { key: "pde", label: "Prescribed PDEs", count: 13 },
  { key: "flow", label: "Fluid mechanics", count: 43 },
  { key: "overall", label: "Overall", count: 80 },
];
export const outcomes: { key: OutcomeKey; label: string; color: string }[] = [
  { key: "full", label: "Full score", color: "#27745d" },
  { key: "partial", label: "Partial score", color: "#a7cbb8" },
  { key: "rejected", label: "Scoring rejection", color: "#d8ab70" },
  { key: "output", label: "Output failure", color: "#a79bb6" },
  { key: "execution", label: "Submission / execution failure", color: "#74818a" },
];
export const familyNames = {
  pde: "Prescribed PDEs",
  flow: "Fluid mechanics",
  fixed: "Fixed problems",
};
export const paperUrl = "https://arxiv.org/abs/2611.21273";
export const repositoryUrl = "https://github.com/AXeonV/CAE-Bench";
export const dataUrl = "https://huggingface.co/datasets/jimzhouzzy2006/CAE-Bench";
export const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`;
