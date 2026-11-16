export type OutcomeKey = "full" | "partial" | "rejected" | "output" | "execution";

export type Outcome = {
  key: OutcomeKey;
  label: string;
  color: string;
};

export type BenchmarkRow = {
  model: string;
  values: Record<OutcomeKey, number>;
};

export const benchmarkSummary = {
  caseCount: 1200,
};

export const outcomes: Outcome[] = [
  { key: "full", label: "Full credit", color: "#07866b" },
  { key: "partial", label: "Partial credit", color: "#8fc9b6" },
  { key: "rejected", label: "Scoring rejection", color: "#e5a056" },
  { key: "output", label: "Output failure", color: "#9b78b3" },
  { key: "execution", label: "Submission / execution failure", color: "#737e87" },
];

/** Illustrative placeholder values; replace with source-verified paper results. */
export const benchmarkRows: BenchmarkRow[] = [
  {
    model: "Model A · Large",
    values: { full: 38, partial: 3, rejected: 49, output: 2, execution: 8 },
  },
  {
    model: "Model B · Large",
    values: { full: 50, partial: 2, rejected: 41, output: 2, execution: 5 },
  },
  {
    model: "Model C · Reasoning",
    values: { full: 57, partial: 5, rejected: 34, output: 0, execution: 4 },
  },
  {
    model: "Model D · Reasoning",
    values: { full: 51, partial: 4, rejected: 38, output: 0, execution: 7 },
  },
  {
    model: "Model E · Code",
    values: { full: 60, partial: 7, rejected: 30, output: 0, execution: 3 },
  },
  {
    model: "Model F · Code",
    values: { full: 60, partial: 6, rejected: 31, output: 0, execution: 3 },
  },
  {
    model: "Model G · Fast",
    values: { full: 53, partial: 4, rejected: 39, output: 0, execution: 4 },
  },
  {
    model: "Model H · Fast",
    values: { full: 58, partial: 8, rejected: 32, output: 0, execution: 2 },
  },
  {
    model: "Model I · Open",
    values: { full: 41, partial: 3, rejected: 21, output: 0, execution: 35 },
  },
  {
    model: "Model J · Open",
    values: { full: 43, partial: 2, rejected: 13, output: 2, execution: 40 },
  },
  {
    model: "Model K · Open",
    values: { full: 38, partial: 1, rejected: 28, output: 0, execution: 33 },
  },
  {
    model: "Model L · Open",
    values: { full: 23, partial: 0, rejected: 4, output: 1, execution: 72 },
  },
];
