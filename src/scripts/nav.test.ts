import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { initNav } from "./nav";

type Callback = (entries: Partial<IntersectionObserverEntry>[]) => void;

const observers: Callback[] = [];

class FakeObserver {
  constructor(cb: Callback) {
    observers.push(cb);
  }
  observe() {}
  unobserve() {}
  disconnect() {}
}

const MARKUP = `
  <nav data-nav>
    <a data-nav-link href="#home">Home</a>
    <a data-nav-link href="#work">Work</a>
    <button data-nav-toggle aria-expanded="false">menu</button>
    <div data-nav-panel><a href="#home">Home</a></div>
    <span data-nav-clock></span>
    <span data-nav-date></span>
  </nav>
  <section id="home"></section>
  <section id="work"></section>`;

beforeEach(() => {
  observers.length = 0;
  vi.stubGlobal("IntersectionObserver", FakeObserver);
  document.body.innerHTML = MARKUP;
});

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
  document.body.style.removeProperty("overflow");
});

describe("initNav", () => {
  it("starts on the paper surface", () => {
    initNav();
    expect(document.querySelector<HTMLElement>("[data-nav]")!.dataset.surface).toBe("paper");
  });

  it("flips to night when the hero leaves the viewport", () => {
    initNav();
    const nav = document.querySelector<HTMLElement>("[data-nav]")!;
    observers[0]([{ isIntersecting: false }]);
    expect(nav.dataset.surface).toBe("night");
    observers[0]([{ isIntersecting: true }]);
    expect(nav.dataset.surface).toBe("paper");
  });

  it("marks the matching link aria-current", () => {
    initNav();
    const workLink = document.querySelector<HTMLAnchorElement>('a[href="#work"]')!;
    observers[1]([{ isIntersecting: true, target: document.getElementById("work")! }]);
    expect(workLink.getAttribute("aria-current")).toBe("true");
  });

  it("opens the mobile panel, locks scroll, and closes on Escape", () => {
    initNav();
    const nav = document.querySelector<HTMLElement>("[data-nav]")!;
    const toggle = document.querySelector<HTMLButtonElement>("[data-nav-toggle]")!;

    toggle.click();
    expect(nav.dataset.open).toBe("1");
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(document.body.style.overflow).toBe("hidden");

    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    expect(nav.dataset.open).toBeUndefined();
    expect(document.body.style.overflow).toBe("");
  });

  it("closes the panel when a link inside it is clicked", () => {
    initNav();
    const nav = document.querySelector<HTMLElement>("[data-nav]")!;
    document.querySelector<HTMLButtonElement>("[data-nav-toggle]")!.click();
    document.querySelector<HTMLAnchorElement>("[data-nav-panel] a")!.click();
    expect(nav.dataset.open).toBeUndefined();
  });

  it("writes the Jakarta clock and date", () => {
    initNav();
    expect(document.querySelector("[data-nav-clock]")!.textContent).toMatch(/^\d{2}:\d{2}$/);
    expect(document.querySelector("[data-nav-date]")!.textContent).toMatch(/\d{4}$/);
  });
});
