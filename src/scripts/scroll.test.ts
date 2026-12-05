import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { onScroll } from "./scroll";

function setScrollY(value: number): void {
  Object.defineProperty(window, "scrollY", { value, configurable: true, writable: true });
}

describe("onScroll", () => {
  let rafCallbacks: FrameRequestCallback[];

  beforeEach(() => {
    rafCallbacks = [];
    vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
      rafCallbacks.push(cb);
      return rafCallbacks.length;
    });
    vi.stubGlobal("cancelAnimationFrame", () => {});
    Object.defineProperty(window, "scrollY", { value: 0, configurable: true, writable: true });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.innerHTML = "";
  });

  it("calls the listener immediately with the current offset", () => {
    const fn = vi.fn();
    const off = onScroll(fn);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith(0);
    off();
  });

  it("registers one passive scroll listener and coalesces bursts into one frame", () => {
    const add = vi.spyOn(window, "addEventListener");
    const fn = vi.fn();
    const off = onScroll(fn);

    const scrollCalls = add.mock.calls.filter(([type]) => type === "scroll");
    expect(scrollCalls).toHaveLength(1);
    expect(scrollCalls[0][2]).toMatchObject({ passive: true });

    setScrollY(300);
    window.dispatchEvent(new Event("scroll"));
    window.dispatchEvent(new Event("scroll"));
    window.dispatchEvent(new Event("scroll"));

    expect(rafCallbacks).toHaveLength(1);
    rafCallbacks[0](0);
    expect(fn).toHaveBeenLastCalledWith(300);
    off();
  });

  it("writes a clamped progress value on #home", () => {
    const hero = document.createElement("div");
    hero.id = "home";
    Object.defineProperty(hero, "offsetHeight", { value: 1000, configurable: true });
    document.body.appendChild(hero);

    const off = onScroll(() => {});
    setScrollY(400);
    window.dispatchEvent(new Event("scroll"));
    rafCallbacks[0](0);

    expect(hero.style.getPropertyValue("--p")).toBe("0.4");
    off();
  });

  it("removes the listener on teardown", () => {
    const remove = vi.spyOn(window, "removeEventListener");
    const off = onScroll(() => {});
    off();
    expect(remove.mock.calls.some(([type]) => type === "scroll")).toBe(true);
  });
});
