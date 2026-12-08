import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import dataset from "../../public/data/benchmark.json";
import type { BenchmarkData } from "../../src/data/benchmark";
import ResultsSection from "../../src/components/ResultsSection.vue";
import TaskExplorer from "../../src/components/TaskExplorer.vue";
import OutcomeChart from "../../src/components/OutcomeChart.vue";
import SiteHeader from "../../src/components/SiteHeader.vue";

const data: BenchmarkData = dataset;
describe("research explorers", () => {
  it("switches task group, chart/table view, and all settings without losing valid data", async () => {
    const wrapper = mount(ResultsSection, { props: { data } });
    expect(wrapper.findAll(".leaderboard-row")).toHaveLength(data.representatives.length);
    await wrapper.get("button[aria-pressed='false']").trigger("click");
    expect(wrapper.get(".metric-tabs button[aria-pressed='true']").text()).toContain(
      "Fixed problems",
    );
    const table = wrapper.findAll(".segmented button").find((b) => b.text() === "Table");
    await table?.trigger("click");
    expect(wrapper.findAll("tbody tr")).toHaveLength(data.representatives.length);
    expect(wrapper.findAll("tbody tr")[0]?.text()).toContain("100.00");
    expect(wrapper.get(".check-control").text()).toBe(`All ${data.configurations.length} settings`);
    await wrapper.get("input[type='checkbox']").setValue(true);
    expect(wrapper.findAll("tbody tr")).toHaveLength(data.configurations.length);
    await wrapper.get("input[type='search']").setValue("no such model");
    expect(wrapper.text()).toContain("No models match");
    const clear = wrapper.findAll("button").find((b) => b.text() === "Clear filters");
    await clear?.trigger("click");
    expect(wrapper.findAll("tbody tr")).toHaveLength(data.configurations.length);
    wrapper.unmount();
  });
  it("filters real tasks and resets pagination after a filter changes", async () => {
    const wrapper = mount(TaskExplorer, { props: { tasks: data.tasks } });
    expect(wrapper.findAll("tbody tr")).toHaveLength(10);
    await wrapper.get(".table-bottom button").trigger("click");
    expect(wrapper.findAll("tbody tr")).toHaveLength(25);
    await wrapper.get("[role=combobox]").trigger("click");
    const prescribed = wrapper
      .findAll("[role=option]")
      .find((option) => option.text() === "Prescribed PDEs");
    if (!prescribed) throw new Error("Prescribed PDE option should be available");
    await prescribed.trigger("click");
    expect(wrapper.findAll("tbody tr")).toHaveLength(10);
    await wrapper.get("input").setValue("heat-conduction");
    expect(wrapper.findAll("tbody tr")).toHaveLength(2);
    await wrapper.get("input").setValue("nothing-matches");
    expect(wrapper.text()).toContain("No tasks match");
    wrapper.unmount();
  });
  it("changes the outcome denominator when the conditional cohort is selected", async () => {
    const wrapper = mount(OutcomeChart, { props: { rows: data.representatives } });
    await wrapper.findAll(".segmented button")[1]?.trigger("click");
    expect(wrapper.findAll("tbody tr")[0]?.text()).toContain("630");
    await wrapper.findAll(".metric-tabs button")[1]?.trigger("click");
    const total = data.representatives[0]?.conditionalOutcomes.total;
    expect(total).toBeLessThan(630);
    expect(wrapper.findAll("tbody tr")[0]?.findAll("td").at(-1)?.text()).toBe(String(total));
    wrapper.unmount();
  });
  it("opens and closes the mobile navigation", async () => {
    const wrapper = mount(SiteHeader);
    await wrapper.get(".menu-toggle").trigger("click");
    expect(wrapper.get(".menu-toggle").attributes("aria-expanded")).toBe("true");
    await wrapper.get("nav a").trigger("click");
    expect(wrapper.get(".menu-toggle").attributes("aria-expanded")).toBe("false");
    wrapper.unmount();
  });
  it("returns keyboard focus to the menu button after Escape", async () => {
    const wrapper = mount(SiteHeader, { attachTo: document.body });
    await wrapper.get(".menu-toggle").trigger("click");
    const link = wrapper.get("nav a").element as HTMLAnchorElement;
    link.focus();
    await wrapper.get("nav a").trigger("keydown", { key: "Escape" });
    expect(wrapper.get(".menu-toggle").attributes("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(wrapper.get(".menu-toggle").element);
    wrapper.unmount();
  });
});
