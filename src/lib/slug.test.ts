import { describe, it, expect } from "vitest";
import { slugify, bySlug } from "./slug";
import { FEATURED, PROJECTS } from "@/data/site";

describe("slugify", () => {
  it("matches every FEATURED slug from its project name", () => {
    for (const p of FEATURED) {
      expect(slugify(p.name)).toBe(p.slug);
    }
  });

  it("lowercases and hyphenates", () => {
    expect(slugify("Forum MPK")).toBe("forum-mpk");
    expect(slugify("XI RPL")).toBe("xi-rpl");
    expect(slugify("LUMOS")).toBe("lumos");
    expect(slugify("Codaptive")).toBe("codaptive");
  });

  it("trims leading and trailing separators", () => {
    expect(slugify("  Hello, World!  ")).toBe("hello-world");
  });
});

describe("bySlug", () => {
  it("finds a project by its slug", () => {
    expect(bySlug(PROJECTS, "forum-mpk")?.name).toBe("Forum MPK");
  });

  it("returns undefined for an unknown slug", () => {
    expect(bySlug(PROJECTS, "does-not-exist")).toBeUndefined();
  });
});
