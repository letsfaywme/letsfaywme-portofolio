import { prefersReducedMotion } from "./scroll";

const OPEN_DELAY = 320;

export function initDoors(): void {
  const doors = document.querySelectorAll<HTMLAnchorElement>("[data-door]");
  if (doors.length === 0) return;

  for (const door of doors) {
    if (door.dataset.init === "1") continue;
    door.dataset.init = "1";

    const leaf = door.querySelector<HTMLElement>(".door-leaf");
    const href = door.getAttribute("href");
    if (!href) continue;

    let navigating = false;

    const open = (event: Event) => {
      if (navigating) return;
      event.preventDefault();
      navigating = true;

      if (!leaf || prefersReducedMotion()) {
        window.location.href = href;
        return;
      }

      leaf.dataset.open = "1";
      window.setTimeout(() => {
        window.location.href = href;
      }, OPEN_DELAY);
    };

    door.addEventListener("click", open);
    door.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") open(event);
    });
  }
}
