import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { initDoors } from "./doors";

function stubMotion(reduce: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn().mockReturnValue({ matches: reduce, addEventListener() {}, removeEventListener() {} }),
  );
}

const MARKUP = `
  <a data-door href="/work/codaptive">
    <div class="door-leaf"></div>
  </a>
  <a data-door href="/work/lumos">
    <div class="door-leaf"></div>
  </a>`;

beforeEach(() => {
  vi.useFakeTimers();
  stubMotion(false);
  document.body.innerHTML = MARKUP;
  vi.stubGlobal("location", { href: "" });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
});

describe("initDoors", () => {
  it("opens the leaf, then navigates after the delay", () => {
    initDoors();
    const door = document.querySelector<HTMLAnchorElement>("[data-door]")!;
    const leaf = door.querySelector<HTMLElement>(".door-leaf")!;

    door.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    expect(leaf.dataset.open).toBe("1");
    expect(window.location.href).toBe("");

    vi.advanceTimersByTime(330);
    expect(window.location.href).toBe("/work/codaptive");
  });

  it("navigates immediately under reduced motion", () => {
    stubMotion(true);
    initDoors();
    const door = document.querySelector<HTMLAnchorElement>("[data-door]")!;

    door.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    expect(window.location.href).toBe("/work/codaptive");
    expect(door.querySelector<HTMLElement>(".door-leaf")!.dataset.open).toBeUndefined();
  });

  it("responds to Enter on a focused door", () => {
    initDoors();
    const door = document.querySelector<HTMLAnchorElement>("[data-door]")!;

    door.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }));
    expect(door.querySelector<HTMLElement>(".door-leaf")!.dataset.open).toBe("1");

    vi.advanceTimersByTime(330);
    expect(window.location.href).toBe("/work/codaptive");
  });
});
