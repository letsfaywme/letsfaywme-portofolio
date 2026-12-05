export const prefersReducedMotion = (): boolean =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Listener = (y: number) => void;

const listeners = new Set<Listener>();
let attached = false;
let frame = 0;
let lastY = 0;

function flush() {
  frame = 0;
  lastY = window.scrollY;
  const hero = document.getElementById("home");
  if (hero) {
    const height = hero.offsetHeight || 1;
    hero.style.setProperty("--p", String(Math.min(Math.max(lastY / height, 0), 1)));
  }
  for (const fn of listeners) fn(lastY);
}

function schedule() {
  if (frame) return;
  frame = requestAnimationFrame(flush);
}

export function onScroll(fn: Listener): () => void {
  listeners.add(fn);
  fn(window.scrollY);

  if (!attached) {
    attached = true;
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
  }

  return () => {
    listeners.delete(fn);
    if (listeners.size === 0 && attached) {
      attached = false;
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    }
  };
}

export function initScroll(): void {
  onScroll(() => {});
}
