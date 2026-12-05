import { describe, it, expect, vi, afterEach } from "vitest";
import { initCounters } from "./counters";

type Callback = (entries: Partial<IntersectionObserverEntry>[]) => void;

let callback: Callback | null = null;

class FakeObserver {
  constructor(cb: Callback) {
    callback = cb;
  }
  observe() {}
  unobserve() {}
  disconnect() {}
}

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
  callback = null;
});

describe("initCounters", () => {
  it("counts up to data-value once in view", async () => {
    vi.stubGlobal("IntersectionObserver", FakeObserver);
    vi.stubGlobal(
      "matchMedia",
      vi.fn().mockReturnValue({ matches: false, addEventListener() {}, removeEventListener() {} }),
    );
    document.body.innerHTML = `<span data-counter data-value="15" data-duration="0.05">0</span>`;

    initCounters();
    const el = document.querySelector<HTMLElement>("[data-counter]")!;
    callback!([{ isIntersecting: true, target: el }]);

    await vi.waitFor(() => expect(el.textContent).toBe("15"), { timeout: 2000 });
  });

  it("writes the final value immediately under reduced motion", () => {
    vi.stubGlobal("IntersectionObserver", FakeObserver);
    vi.stubGlobal(
      "matchMedia",
      vi.fn().mockReturnValue({ matches: true, addEventListener() {}, removeEventListener() {} }),
    );
    document.body.innerHTML = `<span data-counter data-value="8">0</span>`;

    initCounters();
    expect(document.querySelector("[data-counter]")!.textContent).toBe("8");
  });
});
