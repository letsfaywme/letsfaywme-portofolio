export function initExperience(): void {
  const root = document.querySelector<HTMLElement>("[data-experience]");
  if (!root || root.dataset.init === "1") return;
  root.dataset.init = "1";

  const button = root.querySelector<HTMLButtonElement>("[data-exp-more]");
  const items = Array.from(root.querySelectorAll<HTMLElement>("[data-exp-item]"));
  const limit = Number(root.dataset.visible ?? "2");
  if (!button || items.length === 0) return;

  const apply = (expanded: boolean) => {
    if (expanded) root.dataset.expanded = "1";
    else delete root.dataset.expanded;

    for (const [index, item] of items.entries()) {
      if (expanded || index < limit) item.removeAttribute("hidden");
      else item.setAttribute("hidden", "");
    }

    button.setAttribute("aria-expanded", expanded ? "true" : "false");
  };

  button.addEventListener("click", () => apply(root.dataset.expanded !== "1"));
  apply(false);
}
