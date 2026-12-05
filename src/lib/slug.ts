export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function bySlug<T extends { name: string }>(
  items: T[],
  slug: string,
): T | undefined {
  return items.find((item) => slugify(item.name) === slug);
}
