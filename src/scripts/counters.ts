export function initCounters(): void {
  const counters = document.querySelectorAll<HTMLElement>("[data-counter]");
  if (counters.length === 0) return;

  const animate = (el: HTMLElement) => {
    const target = Number(el.dataset.value ?? "0");
    const duration = Number(el.dataset.duration ?? "1.6");
    if (!Number.isFinite(target) || target <= 0) {
      el.textContent = String(target);
      return;
    }

    let start: number | null = null;
    const tick = (now: number) => {
      if (start === null) start = now;
      const progress = Math.min((now - start) / 1000 / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = String(Math.round(eased * target));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const reduce =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduce || typeof IntersectionObserver === "undefined") {
    for (const el of counters) el.textContent = el.dataset.value ?? "0";
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        animate(entry.target as HTMLElement);
      }
    },
    { threshold: 0.4 },
  );

  for (const el of counters) observer.observe(el);
}
