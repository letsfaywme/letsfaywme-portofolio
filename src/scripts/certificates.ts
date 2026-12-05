import { prefersReducedMotion } from "./scroll";

export type SlideSlot = "current" | "prev" | "next" | "hidden";

export function getSlideSlot(index: number, activeIndex: number, total: number): SlideSlot {
  if (index === activeIndex) return "current";
  if (total === 2) return index > activeIndex ? "next" : "prev";
  const diff = (index - activeIndex + total) % total;
  if (diff === 1) return "next";
  if (diff === total - 1) return "prev";
  return "hidden";
}

export function initCertificates(): void {
  const root = document.querySelector<HTMLElement>("[data-certificates]");
  if (!root || root.dataset.init === "1") return;
  root.dataset.init = "1";

  const cards = Array.from(root.querySelectorAll<HTMLElement>("[data-cert-card]"));
  if (cards.length === 0) return;

  const backgrounds = Array.from(root.querySelectorAll<HTMLElement>("[data-bg-index]"));
  const prev = root.querySelector<HTMLButtonElement>("[data-cert-prev]");
  const next = root.querySelector<HTMLButtonElement>("[data-cert-next]");
  const counter = root.querySelector<HTMLElement>("[data-cert-count]");
  const dots = Array.from(root.querySelectorAll<HTMLButtonElement>("[data-cert-dot]"));
  const total = cards.length;
  let activeIndex = 0;

  const paint = () => {
    for (const [index, card] of cards.entries()) {
      const slot = getSlideSlot(index, activeIndex, total);
      card.dataset.slot = slot;
      card.setAttribute("aria-hidden", slot === "current" ? "false" : "true");
      if (slot !== "current") {
        card.style.removeProperty("--tilt-x");
        card.style.removeProperty("--tilt-y");
      }
    }

    for (const [index, background] of backgrounds.entries()) {
      if (index === activeIndex) background.dataset.active = "1";
      else delete background.dataset.active;
    }

    for (const [index, dot] of dots.entries()) {
      if (index === activeIndex) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    }

    if (counter) {
      counter.textContent = `${String(activeIndex + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
    }
  };

  const go = (index: number) => {
    activeIndex = (index + total) % total;
    paint();
  };

  prev?.addEventListener("click", () => go(activeIndex - 1));
  next?.addEventListener("click", () => go(activeIndex + 1));
  for (const [index, dot] of dots.entries()) {
    dot.addEventListener("click", () => go(index));
  }
  for (const [index, card] of cards.entries()) {
    card.addEventListener("click", () => {
      if (index !== activeIndex) go(index);
    });
  }

  root.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      go(activeIndex - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      go(activeIndex + 1);
    }
  });

  const reduced = prefersReducedMotion();
  root.addEventListener("pointermove", (event) => {
    if (reduced || event.pointerType !== "mouse") return;
    const card = (event.target as HTMLElement).closest<HTMLElement>("[data-cert-card]");
    if (!card || card.dataset.slot !== "current") return;
    const rect = card.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    card.style.setProperty("--tilt-x", `${-ny * 8}deg`);
    card.style.setProperty("--tilt-y", `${nx * 10}deg`);
  });
  root.addEventListener("pointerleave", () => {
    for (const card of cards) {
      card.style.removeProperty("--tilt-x");
      card.style.removeProperty("--tilt-y");
    }
  });

  paint();
}
