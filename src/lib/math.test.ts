import { describe, it, expect } from "vitest";
import { clamp, round, adjust } from "./math";

describe("clamp", () => {
  it("keeps values inside the range", () => {
    expect(clamp(50)).toBe(50);
    expect(clamp(-10)).toBe(0);
    expect(clamp(140)).toBe(100);
  });

  it("honours custom bounds", () => {
    expect(clamp(5, 1, 4)).toBe(4);
    expect(clamp(-5, -2, 4)).toBe(-2);
  });
});

describe("round", () => {
  it("rounds to the requested precision", () => {
    expect(round(1.23456)).toBe(1.235);
    expect(round(1.23456, 2)).toBe(1.23);
    expect(round(1.5, 0)).toBe(2);
  });
});

describe("adjust", () => {
  it("maps linearly between ranges", () => {
    expect(adjust(0, 0, 10, 0, 100)).toBe(0);
    expect(adjust(5, 0, 10, 0, 100)).toBe(50);
    expect(adjust(10, 0, 10, 0, 100)).toBe(100);
  });

  it("maps to negative output ranges", () => {
    expect(adjust(0, 0, 1, -8, 8)).toBe(-8);
    expect(adjust(1, 0, 1, -8, 8)).toBe(8);
  });
});
