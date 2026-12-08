import { describe, expect, it } from "vitest";
import dataset from "../../public/data/benchmark.json";
import type { BenchmarkData } from "../../src/data/benchmark";
import { filterTasks, logPosition, rankModels, score } from "../../src/lib/charts";

const data: BenchmarkData = dataset;
describe("research data presentation", () => {
  it("distinguishes a missing score from a measured zero", () => {
    expect(score(null)).toBe("—");
    expect(score(0)).toBe("0.00");
    expect(score(0.5034877)).toBe("50.35");
  });
  it("ranks original precision without mutating paper order", () => {
    const base = dataset.representatives[0];
    const lower = {
      ...base,
      model: "Alpha",
      provider: "a",
      scores: { ...base.scores, varying: 0.50101 },
    };
    const higher = {
      ...base,
      model: "Beta",
      provider: "b",
      scores: { ...base.scores, varying: 0.50102 },
    };
    const rows = [lower, higher];
    expect(score(lower.scores.varying)).toBe(score(higher.scores.varying));
    expect(rankModels(rows, "varying")).toEqual([higher, lower]);
    expect(rows).toEqual([lower, higher]);
    expect(rankModels(rows, "varying", "a")).toEqual([lower]);
    expect(rankModels(rows, "varying", "all", "  BETA ")).toEqual([higher]);
  });
  it("keeps task families and search consistent", () => {
    expect(filterTasks(data.tasks, "pde")).toHaveLength(13);
    expect(filterTasks(data.tasks, "flow")).toHaveLength(43);
    expect(filterTasks(data.tasks, "fixed")).toHaveLength(24);
    expect(filterTasks(data.tasks, "all", "heat-conduction")).toHaveLength(2);
    expect(filterTasks(data.tasks, "all", "HEAT conduction")).toHaveLength(2);
    expect(filterTasks(data.tasks, "all", "not-an-existing-task")).toHaveLength(0);
  });
  it("maps cost decades at equal logarithmic intervals", () => {
    expect(logPosition(0.001, 60, 400)).toBe(60);
    expect(logPosition(0.01, 60, 400)).toBe(160);
    expect(logPosition(10, 60, 400)).toBe(460);
  });
  it("preserves cohort counts and disjoint outcome counts", () => {
    expect(data.representatives).toHaveLength(data.metadata.modelCount);
    expect(data.configurations).toHaveLength(data.metadata.configurationCount);
    expect(data.tasks).toHaveLength(80);
    expect(data.tasks.reduce((sum, t) => sum + t.cases, 0)).toBe(630);
    for (const row of data.configurations) {
      for (const counts of [row.outcomes, row.conditionalOutcomes]) {
        expect(
          counts.full + counts.partial + counts.rejected + counts.output + counts.execution,
        ).toBe(counts.total);
      }
    }
  });
  it("distinguishes missing submission from a missing report", () => {
    const missing = dataset.taskResults.filter(
      (row) => row.configuration === "gpt-6-luna--max" && !row.submitted,
    );
    expect(missing).toHaveLength(17);
    expect(missing.every((row) => row.reported && row.score === 0)).toBe(true);
    const unreported = dataset.taskResults.filter((row) => !row.reported);
    expect(unreported.some((row) => row.configuration === "qwen3.8-flash--medium")).toBe(true);
    expect(unreported.every((row) => row.score === null)).toBe(true);
  });
});
