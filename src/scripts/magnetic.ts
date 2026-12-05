export function initMagnetic(): void {
  const targets = document.querySelectorAll<HTMLElement>("[data-magnetic]");
  if (targets.length === 0) return;

  const reduce =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return;

  for (const el of targets) {
    if (el.dataset.init === "1") continue;
    el.dataset.init = "1";

    const onMove = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;
      el.style.transform = `translate(${x * 0.22}px, ${y * 0.22 - 2}px)`;
    };

    const onLeave = () => {
      el.style.transform = "";
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
  }
}
