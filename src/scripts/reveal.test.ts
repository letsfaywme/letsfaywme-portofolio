import { describe, it, expect, vi, afterEach } from "vitest";
import { initReveal } from "./reveal";

type Callback = (entries: Partial<IntersectionObserverEntry>[]) => void;

let callback: Callback | null = null;
const observed: Element[] = [];

class FakeObserver {
  constructor(cb: Callback) {
    callback = cb;
  }
  observe(el: Element) {
    observed.push(el);
  }
  unobserve(el: Element) {
    const i = observed.indexOf(el);
    if (i >= 0) observed.splice(i, 1);
  }
  disconnect() {
    observed.length = 0;
  }
}

function stubMotion(reduce: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn().mockReturnValue({ matches: reduce, addEventListener() {}, removeEventListener() {} }),
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
  callback = null;
  observed.length = 0;
});

describe("initReveal", () => {
  it("reveals an element when it intersects", () => {
    stubMotion(false);
    vi.stubGlobal("IntersectionObserver", FakeObserver);
    document.body.innerHTML = `<div data-reveal id="a"></div>`;

    initReveal();
    expect(observed).toHaveLength(1);
    expect(document.getElementById("a")!.classList.contains("is-visible")).toBe(false);

    callback!([{ isIntersecting: true, target: document.getElementById("a")! }]);
    expect(document.getElementById("a")!.classList.contains("is-visible")).toBe(true);
  });

  it("reveals everything immediately under reduced motion", () => {
    stubMotion(true);
    vi.stubGlobal("IntersectionObserver", FakeObserver);
    document.body.innerHTML = `<div data-reveal id="a"></div><div data-reveal id="b"></div>`;

    initReveal();
    expect(document.getElementById("a")!.classList.contains("is-visible")).toBe(true);
    expect(document.getElementById("b")!.classList.contains("is-visible")).toBe(true);
    expect(observed).toHaveLength(0);
  });
});
