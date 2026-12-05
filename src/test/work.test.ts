// @vitest-environment node
import { describe, it, expect } from "vitest";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import WorkPage, { getStaticPaths } from "@/pages/work/[slug].astro";
import { FEATURED, PROJECTS } from "@/data/site";

type WorkProps = {
  project: (typeof PROJECTS)[number];
  meta: (typeof FEATURED)[number];
};

async function renderWork(props: WorkProps) {
  const container = await AstroContainer.create();
  return container.renderToString(WorkPage, { props });
}

describe("work detail page", () => {
  it("returns exactly the four featured slugs", () => {
    const paths = getStaticPaths();
    expect(paths.map((path) => path.params.slug)).toEqual([
      "codaptive",
      "forum-mpk",
      "xi-rpl",
      "lumos",
    ]);
  });

  it("renders the project copy, tags and links for forum-mpk", async () => {
    const path = getStaticPaths().find((entry) => entry.params.slug === "forum-mpk")!;
    const html = await renderWork(path.props as WorkProps);
    const project = path.props.project;

    expect(html).toContain(project.name);
    expect(html).toContain(project.description);
    for (const tag of project.tags) expect(html).toContain(tag);
    expect(html).toContain(`href="${project.demoUrl}"`);
    expect(html).toContain(`href="${project.repoUrl}"`);
    expect(html).toContain("Back to the doors");
  });
});
