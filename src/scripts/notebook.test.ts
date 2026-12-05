import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { nextRoleIndex, initNotebook } from "./notebook";

function stubMotion(reduce: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn().mockReturnValue({ matches: reduce, addEventListener() {}, removeEventListener() {} }),
  );
}

function markup(): string {
  return `
    <div id="home" data-ready="0">
      <div data-notebook data-roles="Project Manager|Web Developer|App Developer|UI/UX Designer|Graphic Designer">
        <div class="nb-page"><span class="nb-role">Project Manager</span><span class="nb-index">01 / 05</span></div>
      </div>
    </div>`;
}

beforeEach(() => {
  vi.useFakeTimers();
  stubMotion(false);
  document.body.innerHTML = markup();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
});

describe("nextRoleIndex", () => {
  it("cycles through five roles and wraps", () => {
    expect(nextRoleIndex(0, 5)).toBe(1);
    expect(nextRoleIndex(1, 5)).toBe(2);
    expect(nextRoleIndex(3, 5)).toBe(4);
    expect(nextRoleIndex(4, 5)).toBe(0);
  });

  it("handles a single role", () => {
    expect(nextRoleIndex(0, 1)).toBe(0);
  });

  it("handles zero roles without dividing by zero", () => {
    expect(nextRoleIndex(3, 0)).toBe(0);
  });
});

describe("initNotebook", () => {
  it("does not rotate before the loader signals readiness", () => {
    initNotebook();
    vi.advanceTimersByTime(10_000);
    expect(document.querySelector(".nb-index")!.textContent).toBe("01 / 05");
  });

  it("starts rotating once #home is marked ready", () => {
    initNotebook();
    document.getElementById("home")!.dataset.ready = "1";
    window.dispatchEvent(new Event("loader:done"));
    vi.advanceTimersByTime(3600);
    expect(document.querySelector(".nb-index")!.textContent).toBe("02 / 05");
  });

  it("advances on click without waiting for the interval", () => {
    initNotebook();
    document.getElementById("home")!.dataset.ready = "1";
    window.dispatchEvent(new Event("loader:done"));
    const page = document.querySelector<HTMLElement>(".nb-page")!;
    document.querySelector<HTMLElement>("[data-notebook]")!.dispatchEvent(new MouseEvent("click"));
    page.dispatchEvent(new Event("transitionend"));
    expect(document.querySelector(".nb-role")!.textContent).toBe("Web Developer");
  });
});
