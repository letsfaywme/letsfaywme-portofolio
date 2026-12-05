import { prefersReducedMotion } from "./scroll";

export function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function progressPercent(index: number, total: number): number {
  if (total <= 0) return 0;
  const pct = ((index + 1) / total) * 100;
  return Math.min(Math.max(pct, 0), 100);
}

export function initStory(): void {
  const root = document.querySelector<HTMLElement>("[data-story]");
  if (!root || root.dataset.init === "1") return;
  root.dataset.init = "1";

  const entries = Array.from(root.querySelectorAll<HTMLElement>("[data-story-entry]"));
  const yearEl = root.querySelector<HTMLElement>("[data-story-year]");
  const periodEl = root.querySelector<HTMLElement>("[data-story-period]");
  const countEl = root.querySelector<HTMLElement>("[data-story-count]");
  const progressEl = root.querySelector<HTMLElement>("[data-story-progress]");
  const dot = root.querySelector<HTMLElement>("[data-story-dot]");
  const rail = root.querySelector<HTMLElement>(".story-rail");
  if (entries.length === 0) return;

  let active = -1;

  const paint = (index: number) => {
    if (index === active) return;
    active = index;
    const entry = entries[index];

    for (const [i, el] of entries.entries()) {
      if (i === index) el.dataset.active = "1";
      else delete el.dataset.active;
    }

    if (yearEl) yearEl.textContent = entry.dataset.year ?? "";
    if (periodEl) periodEl.textContent = entry.dataset.period ?? "";
    if (countEl) countEl.textContent = `${pad2(index + 1)} / ${pad2(entries.length)}`;
    if (progressEl) progressEl.style.width = `${progressPercent(index, entries.length)}%`;

    if (dot && rail) {
      const offset = entry.offsetTop + entry.offsetHeight / 2;
      dot.style.transform = `translate3d(0, ${offset}px, 0)`;
    }
  };

  paint(0);

  if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
    return;
  }

  const observer = new IntersectionObserver(
    (records) => {
      for (const record of records) {
        if (!record.isIntersecting) continue;
        const index = entries.indexOf(record.target as HTMLElement);
        if (index >= 0) paint(index);
      }
    },
    { rootMargin: "-20% 0px -60% 0px", threshold: 0 },
  );

  for (const entry of entries) observer.observe(entry);

  document.addEventListener("astro:before-swap", () => observer.disconnect(), { once: true });
}
