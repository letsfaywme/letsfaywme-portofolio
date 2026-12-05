export function initEducation(): void {
  const root = document.querySelector<HTMLElement>("[data-education]");
  if (!root || root.dataset.init === "1") return;
  root.dataset.init = "1";

  root.addEventListener("click", (event) => {
    const toggle = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-school-toggle]");
    if (!toggle) return;

    const item = toggle.closest<HTMLElement>("[data-school]");
    if (!item) return;

    const open = item.dataset.open === "1";
    if (open) {
      delete item.dataset.open;
      toggle.setAttribute("aria-expanded", "false");
    } else {
      item.dataset.open = "1";
      toggle.setAttribute("aria-expanded", "true");
    }
  });
}
