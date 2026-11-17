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
    const before = data.representatives.map((row) => row.id);
    const ranked = rankModels(data.representatives, "varying");
    expect(ranked[0]?.id).toBe("gpt-6.1-sol--medium");
    expect(data.representatives.map((row) => row.id)).toEqual(before);
    expect(rankModels(data.representatives, "varying", "gemini")).toHaveLength(2);
    expect(rankModels(data.representatives, "varying", "all", "  ASTRA ")).toHaveLength(1);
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
    expect(data.representatives).toHaveLength(12);
    expect(data.configurations).toHaveLength(26);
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
    expect(unreported).toHaveLength(1);
    expect(unreported[0]?.score).toBeNull();
    expect(unreported[0]?.configuration).toBe("qwen3.8-flash--medium");
  });
});
