import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import SelectMenu from "../../src/components/atom/SelectMenu.vue";
const options = [
  { value: "all", label: "All providers" },
  { value: "openai", label: "OpenAI" },
  { value: "gemini", label: "Google" },
];
const create = () =>
  mount(SelectMenu, {
    props: { modelValue: "all", options, label: "Filter provider" },
    attachTo: document.body,
  });
describe("styled select menu", () => {
  it("selects an option and closes without a native popup", async () => {
    const wrapper = create();
    expect(wrapper.find("select").exists()).toBe(false);
    await wrapper.get("[role=combobox]").trigger("click");
    expect(wrapper.findAll("[role=option]")).toHaveLength(3);
    await wrapper.get('[role="option"]:nth-child(3)').trigger("click");
    expect(wrapper.emitted("update:modelValue")?.[0]).toEqual(["gemini"]);
    expect(wrapper.find("[role=listbox]").exists()).toBe(false);
    await wrapper.setProps({ modelValue: "gemini" });
    expect(wrapper.get("[role=combobox]").text()).toContain("Google");
    wrapper.unmount();
  });
  it("supports arrows, Home, End, and Enter while keeping focus on the trigger", async () => {
    const wrapper = create();
    const control = wrapper.get("[role=combobox]");
    (control.element as HTMLButtonElement).focus();
    await control.trigger("keydown", { key: "ArrowDown" });
    await control.trigger("keydown", { key: "End" });
    expect(wrapper.get('[role="option"]:nth-child(3)').classes()).toContain("is-active");
    await control.trigger("keydown", { key: "Home" });
    await control.trigger("keydown", { key: "ArrowDown" });
    await control.trigger("keydown", { key: "Enter" });
    expect(wrapper.emitted("update:modelValue")?.[0]).toEqual(["openai"]);
    expect(document.activeElement).toBe(control.element);
    wrapper.unmount();
  });
  it("cancels Escape, Tab and outside clicks without changing selection", async () => {
    const wrapper = create();
    const control = wrapper.get("[role=combobox]");
    for (const key of ["Escape", "Tab"]) {
      await control.trigger("click");
      await control.trigger("keydown", { key: "ArrowDown" });
      await control.trigger("keydown", { key });
      expect(wrapper.find("[role=listbox]").exists()).toBe(false);
    }
    await control.trigger("click");
    document.body.dispatchEvent(new Event("pointerdown", { bubbles: true }));
    await wrapper.vm.$nextTick();
    expect(wrapper.find("[role=listbox]").exists()).toBe(false);
    expect(wrapper.emitted("update:modelValue")).toBeUndefined();
    wrapper.unmount();
  });
  it("supports typeahead and handles empty options", async () => {
    const wrapper = create();
    const control = wrapper.get("[role=combobox]");
    await control.trigger("keydown", { key: "g" });
    await control.trigger("keydown", { key: "Enter" });
    expect(wrapper.emitted("update:modelValue")?.[0]).toEqual(["gemini"]);
    await wrapper.setProps({ options: [] });
    expect(control.attributes("disabled")).toBeDefined();
    expect(wrapper.find("[role=listbox]").exists()).toBe(false);
    wrapper.unmount();
  });
});
