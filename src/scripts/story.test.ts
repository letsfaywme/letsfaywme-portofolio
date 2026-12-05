import { describe, it, expect } from "vitest";
import { pad2, progressPercent } from "./story";

describe("pad2", () => {
  it("zero-pads single digits", () => {
    expect(pad2(4)).toBe("04");
    expect(pad2(0)).toBe("00");
    expect(pad2(9)).toBe("09");
  });

  it("leaves double digits alone", () => {
    expect(pad2(10)).toBe("10");
    expect(pad2(99)).toBe("99");
  });
});

describe("progressPercent", () => {
  it("maps the first entry to one step of five", () => {
    expect(progressPercent(0, 5)).toBe(20);
  });

  it("reaches 100 on the last entry", () => {
    expect(progressPercent(4, 5)).toBe(100);
  });

  it("clamps out-of-range indexes", () => {
    expect(progressPercent(-3, 5)).toBe(0);
    expect(progressPercent(9, 5)).toBe(100);
  });

  it("returns 0 for an empty list", () => {
    expect(progressPercent(0, 0)).toBe(0);
  });
});
