import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { initEducation } from "./education";

const MARKUP = `
  <div data-education>
    <div data-school>
      <button data-school-toggle aria-expanded="false">+3 more</button>
      <ul class="edu-item__achievements"></ul>
    </div>
  </div>`;

beforeEach(() => {
  document.body.innerHTML = MARKUP;
});

afterEach(() => {
  document.body.innerHTML = "";
});

describe("initEducation", () => {
  it("opens a school and mirrors aria-expanded", () => {
    initEducation();
    const toggle = document.querySelector<HTMLButtonElement>("[data-school-toggle]")!;
    const item = document.querySelector<HTMLElement>("[data-school]")!;

    toggle.click();
    expect(item.dataset.open).toBe("1");
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
  });

  it("closes it again", () => {
    initEducation();
    const toggle = document.querySelector<HTMLButtonElement>("[data-school-toggle]")!;
    const item = document.querySelector<HTMLElement>("[data-school]")!;

    toggle.click();
    toggle.click();
    expect(item.dataset.open).toBeUndefined();
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
  });
});
