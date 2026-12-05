import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { initExperience } from "./experience";

const MARKUP = `
  <div data-experience data-visible="2">
    <div data-exp-item>one</div>
    <div data-exp-item>two</div>
    <div data-exp-item>three</div>
    <div data-exp-item>four</div>
    <button data-exp-more>
      <span class="exp-toggle-open">Show all 4 experiences →</span>
      <span class="exp-toggle-close">← Show less</span>
    </button>
  </div>`;

beforeEach(() => {
  document.body.innerHTML = MARKUP;
});

afterEach(() => {
  document.body.innerHTML = "";
});

describe("initExperience", () => {
  it("shows only the first two items initially", () => {
    initExperience();
    const items = document.querySelectorAll<HTMLElement>("[data-exp-item]");
    expect(items[0].hasAttribute("hidden")).toBe(false);
    expect(items[1].hasAttribute("hidden")).toBe(false);
    expect(items[2].hasAttribute("hidden")).toBe(true);
    expect(items[3].hasAttribute("hidden")).toBe(true);
  });

  it("reveals everything and relabels the button", () => {
    initExperience();
    const button = document.querySelector<HTMLButtonElement>("[data-exp-more]")!;
    const items = document.querySelectorAll<HTMLElement>("[data-exp-item]");

    button.click();
    expect(Array.from(items).every((item) => !item.hasAttribute("hidden"))).toBe(true);
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(document.querySelector<HTMLElement>("[data-experience]")!.dataset.expanded).toBe("1");
  });

  it("collapses back to the limit", () => {
    initExperience();
    const button = document.querySelector<HTMLButtonElement>("[data-exp-more]")!;
    const items = document.querySelectorAll<HTMLElement>("[data-exp-item]");

    button.click();
    button.click();
    expect(items[2].hasAttribute("hidden")).toBe(true);
    expect(document.querySelector<HTMLElement>("[data-experience]")!.dataset.expanded).toBeUndefined();
  });
});
