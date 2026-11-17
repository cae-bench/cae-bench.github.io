import { mount } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";
import dataset from "../../public/data/benchmark.json";
import ReasoningSection from "../../src/components/ReasoningSection.vue";

const chart = () => mount(ReasoningSection, { props: { rows: dataset.configurations } });
const costSvg = "svg[aria-labelledby='cost-title cost-desc']";
const effortSvg = "svg[aria-labelledby='effort-title effort-desc']";
describe("chart point hover boundaries", () => {
  it("restores point size when the pointer leaves a point or chart", async () => {
    const wrapper = chart();
    const svg = wrapper.get(costSvg);
    const point = svg.get(".chart-point");
    await point.trigger("mouseenter");
    expect(point.attributes("r")).toBe("7");
    await point.trigger("mouseleave");
    expect(point.attributes("r")).toBe("5");
    await point.trigger("mouseenter");
    await svg.trigger("mouseleave");
    expect(point.attributes("r")).toBe("5");
    wrapper.unmount();
  });
  it("does not keep clicked or focused points enlarged", async () => {
    const wrapper = chart();
    const point = wrapper.get(costSvg).get(".chart-point");
    await point.trigger("focus");
    await point.trigger("click");
    expect(point.attributes("r")).toBe("5");
    wrapper.unmount();
  });
  it("keeps hover local to one chart", async () => {
    const wrapper = chart();
    await wrapper.get(effortSvg).get(".chart-point").trigger("mouseenter");
    expect(wrapper.get(costSvg).get(".chart-point").attributes("r")).toBe("5");
    wrapper.unmount();
  });
  it("clears hover outside the actual plot bounds and on metric changes", async () => {
    const wrapper = chart();
    const svg = wrapper.get(costSvg);
    vi.spyOn(svg.element, "getBoundingClientRect").mockReturnValue({
      left: 0,
      top: 0,
      width: 530,
      height: 360,
      right: 530,
      bottom: 360,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });
    const point = svg.get(".chart-point");
    await point.trigger("mouseenter");
    await svg.trigger("mousemove", { clientX: 20, clientY: 30 });
    expect(point.attributes("r")).toBe("5");
    await point.trigger("mouseenter");
    await wrapper.get(".metric-tabs button[aria-pressed='false']").trigger("click");
    expect(point.attributes("r")).toBe("5");
    wrapper.unmount();
  });
  it.each([
    { width: 1000, height: 420, clientX: 240, clientY: 120 },
    { width: 530, height: 500, clientX: 200, clientY: 90 },
  ])("uses the actual SVG plot bounds with letterboxing: %o", async (rect) => {
    const wrapper = chart();
    const svg = wrapper.get(costSvg);
    vi.spyOn(svg.element, "getBoundingClientRect").mockReturnValue({
      left: 0,
      top: 0,
      width: rect.width,
      height: rect.height,
      right: rect.width,
      bottom: rect.height,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });
    const point = svg.get(".chart-point");
    await point.trigger("mouseenter");
    await svg.trigger("mousemove", { clientX: rect.clientX, clientY: rect.clientY });
    expect(point.attributes("r")).toBe("5");
    wrapper.unmount();
  });
});
