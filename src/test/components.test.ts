// @vitest-environment node
import { describe, it, expect } from "vitest";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import Hero from "@/components/Hero.astro";
import Doors from "@/components/Doors.astro";
import { FEATURED, ROLES } from "@/data/site";

async function render(Component: Parameters<typeof AstroContainer.prototype.renderToString>[0]) {
  const container = await AstroContainer.create();
  return container.renderToString(Component);
}

describe("Hero", () => {
  it("renders the name, first role and the counter", async () => {
    const html = await render(Hero);
    expect(html).toContain("Hi, I'm Fayakun.");
    expect(html).toContain(ROLES[0]);
    expect(html).toContain("01 / 05");
  });

  it("renders both CTA targets", async () => {
    const html = await render(Hero);
    expect(html).toContain('href="#contact"');
    expect(html).toContain('href="#work"');
  });

  it("does not reference Google Fonts", async () => {
    const html = await render(Hero);
    expect(html).not.toContain("fonts.googleapis");
  });
});

describe("Doors", () => {
  it("renders exactly four doors", async () => {
    const html = await render(Doors);
    expect((html.match(/class="door"/g) ?? []).length).toBe(4);
  });

  it("links every door to its work slug", async () => {
    const html = await render(Doors);
    for (const project of FEATURED) {
      expect(html).toContain(`href="/work/${project.slug}"`);
      expect(html).toContain(project.plaque);
    }
  });
});
