import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, describe, expect, it, vi } from "vitest";
import dataset from "../../public/data/benchmark.json";
import App from "../../src/App.vue";
import PaperSection from "../../src/components/PaperSection.vue";

afterEach(() => {
  vi.unstubAllGlobals();
});
describe("loading and citation recovery", () => {
  it("shows a recoverable data error and loads successfully on retry", async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce({ ok: true, json: async () => dataset });
    vi.stubGlobal("fetch", fetchMock);
    const wrapper = mount(App);
    await flushPromises();
    expect(wrapper.text()).toContain("The data could not be loaded.");
    const retry = wrapper.findAll("button").find((b) => b.text().includes("Try again"));
    await retry?.trigger("click");
    await flushPromises();
    expect(wrapper.text()).toContain("Reusable CAE");
    expect(wrapper.findAll(".leaderboard-row")).toHaveLength(dataset.representatives.length);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    wrapper.unmount();
  });
  it("offers a selected citation when clipboard access fails", async () => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: vi.fn().mockRejectedValue(new Error("denied")) },
    });
    const wrapper = mount(PaperSection, { attachTo: document.body });
    await wrapper.get("button").trigger("click");
    await flushPromises();
    expect(wrapper.text()).toContain("selected for manual copying");
    expect(wrapper.get("details").attributes("open")).toBeDefined();
    expect(document.activeElement).toBe(wrapper.get("textarea").element);
    wrapper.unmount();
  });
  it("copies the complete author citation and supports repeated copying", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    const wrapper = mount(PaperSection);
    await wrapper.get("button").trigger("click");
    await flushPromises();
    expect(wrapper.get("button").text()).toContain("Citation copied");
    expect(writeText.mock.calls[0]?.[0]).toContain("Tianyou Liu");
    expect(writeText.mock.calls[0]?.[0]).toContain("2611.21273");
    await wrapper.get("button").trigger("click");
    await flushPromises();
    expect(writeText).toHaveBeenCalledTimes(2);
    wrapper.unmount();
  });
});
