import { prefersReducedMotion } from "./scroll";

let observer: IntersectionObserver | null = null;

export function initReveal(): void {
  const targets = document.querySelectorAll<HTMLElement>("[data-reveal]");
  if (targets.length === 0) return;

  if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
    for (const el of targets) el.classList.add("is-visible");
    return;
  }

  observer?.disconnect();
  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-visible");
        observer?.unobserve(entry.target);
      }
    },
    { threshold: 0.1, rootMargin: "0px 0px -60px 0px" },
  );

  for (const el of targets) observer.observe(el);
}
