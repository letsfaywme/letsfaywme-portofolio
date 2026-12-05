import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

// Dynamic import is required: the module holds once-per-session state (`hasRun`),
// so each test must load a fresh module instance.
async function loadInitLoader() {
  vi.resetModules();
  const mod = await import("./loader");
  return mod.initLoader;
}

beforeEach(() => {
  vi.useFakeTimers();
  sessionStorage.clear();
  document.body.innerHTML = `<div id="home"></div><div data-loader></div>`;
});

afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = "";
});

describe("initLoader", () => {
  it("does nothing before 2000 ms", async () => {
    const initLoader = await loadInitLoader();
    initLoader();
    const loader = document.querySelector<HTMLElement>("[data-loader]")!;
    vi.advanceTimersByTime(1999);
    expect(loader.dataset.state).toBeUndefined();
  });

  it("marks the loader done at 2000 ms", async () => {
    const initLoader = await loadInitLoader();
    initLoader();
    const loader = document.querySelector<HTMLElement>("[data-loader]")!;
    vi.advanceTimersByTime(2000);
    expect(loader.dataset.state).toBe("done");
  });

  it("dispatches exactly one loader:done at 2900 ms and marks the hero ready", async () => {
    const initLoader = await loadInitLoader();
    const handler = vi.fn();
    window.addEventListener("loader:done", handler);
    initLoader();

    vi.advanceTimersByTime(2899);
    expect(handler).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);
    expect(handler).toHaveBeenCalledTimes(1);
    expect(document.getElementById("home")!.dataset.ready).toBe("1");
    expect(vi.getTimerCount()).toBe(0);

    window.removeEventListener("loader:done", handler);
  });

  it("is idempotent for the same page", async () => {
    const initLoader = await loadInitLoader();
    initLoader();
    initLoader();
    const handler = vi.fn();
    window.addEventListener("loader:done", handler);
    vi.advanceTimersByTime(2900);
    expect(handler).toHaveBeenCalledTimes(1);
    window.removeEventListener("loader:done", handler);
  });

  it("does not re-gate a later page load in the same session", async () => {
    const initLoader = await loadInitLoader();
    initLoader();
    vi.advanceTimersByTime(2900);

    // simulate a client-side navigation back to the home page in the same session
    document.body.innerHTML = `<div id="home"></div><div data-loader></div>`;
    const handler = vi.fn();
    window.addEventListener("loader:done", handler);

    initLoader();
    const loader = document.querySelector<HTMLElement>("[data-loader]")!;
    expect(loader.dataset.state).toBe("done");
    expect(loader.hidden).toBe(true);
    expect(document.getElementById("home")!.dataset.ready).toBe("1");
    expect(handler).toHaveBeenCalledTimes(1);

    window.removeEventListener("loader:done", handler);
  });
});
