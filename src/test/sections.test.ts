// @vitest-environment node
import { describe, it, expect } from "vitest";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import Certificates from "@/components/sections/Certificates.astro";
import Skills from "@/components/sections/Skills.astro";
import Education from "@/components/sections/Education.astro";
import { CERTIFICATES, SCHOOLS, SKILL_ROWS } from "@/data/site";

async function render(Component: Parameters<typeof AstroContainer.prototype.renderToString>[0]) {
  const container = await AstroContainer.create();
  return container.renderToString(Component);
}

describe("Certificates", () => {
  it("renders both subheadings", async () => {
    const html = await render(Certificates);
    expect(html).toContain("Current Achievements");
    expect(html).toContain("Certificates &amp; Learning");
  });

  it("links every certificate", async () => {
    const html = await render(Certificates);
    for (const cert of CERTIFICATES) {
      expect(html).toContain(`href="${cert.url}"`);
    }
  });

  it("shows the year on both achievement cards", async () => {
    const html = await render(Certificates);
    expect((html.match(/class="achievement-year"/g) ?? []).length).toBe(2);
  });
});

describe("Skills", () => {
  it("renders the heading and the station count", async () => {
    const html = await render(Skills);
    const total = SKILL_ROWS.reduce((sum, row) => sum + row.items.length, 0);
    expect(html).toContain("toolkit");
    expect(html).toContain(String(total).padStart(2, "0"));
  });

  it("renders the marquee tracks in both directions", async () => {
    const html = await render(Skills);
    expect(html).toContain("--dir:normal");
    expect(html).toContain("--dir:reverse");
  });

  it("renders the skill names from the data", async () => {
    const html = await render(Skills);
    expect(html).toContain("TypeScript");
    expect(html).toContain("React");
    expect(html).toContain("Figma");
  });
});

describe("Education", () => {
  it("renders all three schools", async () => {
    const html = await render(Education);
    for (const school of SCHOOLS) {
      expect(html).toContain(school.school);
    }
  });

  it("renders the SMK major and a leadership achievement", async () => {
    const html = await render(Education);
    expect(html).toContain("Rekayasa Perangkat Lunak");
    expect(html).toContain("Ketua OSIS 2024–2025");
  });

  it("alternates left/right sides", async () => {
    const html = await render(Education);
    const sides = [...html.matchAll(/class="edu-item[^"]*" data-school data-side="(\w+)"/g)].map(
      (match) => match[1],
    );
    expect(sides).toEqual(["left", "right", "left"]);
  });
});
