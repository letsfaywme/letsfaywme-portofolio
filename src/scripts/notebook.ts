import { prefersReducedMotion } from "./scroll";

export function nextRoleIndex(current: number, total: number): number {
  if (total <= 0) return 0;
  return (current + 1) % total;
}

export function initNotebook(): void {
  const root = document.querySelector<HTMLElement>("[data-notebook]");
  const hero = document.getElementById("home");
  if (!root || root.dataset.init === "1") return;
  root.dataset.init = "1";

  const page = root.querySelector<HTMLElement>(".nb-page");
  const roleEl = root.querySelector<HTMLElement>(".nb-role");
  const indexEl = root.querySelector<HTMLElement>(".nb-index");
  const roles = (root.dataset.roles ?? "").split("|").filter(Boolean);
  if (!page || !roleEl || !indexEl || roles.length === 0) return;

  const reduced = prefersReducedMotion();
  let current = 0;
  let flipping = false;
  let timer = 0;
  let started = false;

  const paint = () => {
    roleEl.textContent = roles[current];
    indexEl.textContent = `${String(current + 1).padStart(2, "0")} / ${String(roles.length).padStart(2, "0")}`;
  };

  const advance = () => {
    if (flipping) return;
    current = nextRoleIndex(current, roles.length);

    if (reduced) {
      paint();
      return;
    }

    flipping = true;
    page.dataset.flip = "out";

    const swap = () => {
      page.removeEventListener("transitionend", swap);
      paint();
      page.dataset.flip = "in";
      flipping = false;
    };

    page.addEventListener("transitionend", swap, { once: true });
    window.setTimeout(swap, 320);
  };

  const start = () => {
    if (started) return;
    started = true;
    paint();
    if (!reduced) timer = window.setInterval(advance, 3200);
  };

  root.addEventListener("click", advance);
  root.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      advance();
    }
  });

  if (hero?.dataset.ready === "1") {
    start();
  } else {
    window.addEventListener("loader:done", start, { once: true });
  }

  document.addEventListener(
    "astro:before-swap",
    () => {
      window.clearInterval(timer);
      window.removeEventListener("loader:done", start);
    },
    { once: true },
  );
}
