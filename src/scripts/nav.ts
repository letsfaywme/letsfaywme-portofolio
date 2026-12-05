export type NavSurface = "paper" | "night";

export function initNav(): void {
  const nav = document.querySelector<HTMLElement>("[data-nav]");
  if (!nav || nav.dataset.init === "1") return;
  nav.dataset.init = "1";

  const links = Array.from(nav.querySelectorAll<HTMLAnchorElement>("[data-nav-link]"));
  const toggle = nav.querySelector<HTMLButtonElement>("[data-nav-toggle]");
  const panel = nav.querySelector<HTMLElement>("[data-nav-panel]");
  const clock = nav.querySelector<HTMLElement>("[data-nav-clock]");
  const date = nav.querySelector<HTMLElement>("[data-nav-date]");
  const hero = document.getElementById("home");

  const setSurface = (surface: NavSurface) => {
    nav.dataset.surface = surface;
  };

  setSurface("paper");

  if (hero && typeof IntersectionObserver !== "undefined") {
    const observer = new IntersectionObserver(
      ([entry]) => setSurface(entry.isIntersecting ? "paper" : "night"),
      { rootMargin: "-40% 0px -40% 0px" },
    );
    observer.observe(hero);
  }

  const paintClock = () => {
    const now = new Date();
    if (clock) {
      clock.textContent = new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Asia/Jakarta",
      }).format(now);
    }
    if (date) {
      date.textContent = new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Asia/Jakarta",
      }).format(now);
    }
  };

  paintClock();
  window.setInterval(paintClock, 30_000);

  const closePanel = () => {
    delete nav.dataset.open;
    toggle?.setAttribute("aria-expanded", "false");
    document.body.style.removeProperty("overflow");
  };

  toggle?.addEventListener("click", () => {
    const open = nav.dataset.open === "1";
    if (open) {
      closePanel();
      return;
    }
    nav.dataset.open = "1";
    toggle.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
  });

  panel?.addEventListener("click", (event) => {
    if ((event.target as HTMLElement).closest("a")) closePanel();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.dataset.open === "1") closePanel();
  });

  document.addEventListener("click", (event) => {
    if (nav.dataset.open !== "1") return;
    if (!nav.contains(event.target as Node)) closePanel();
  });

  if (typeof IntersectionObserver !== "undefined") {
    const sections = links
      .map((link) => link.getAttribute("href")?.slice(1) ?? "")
      .filter(Boolean)
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    const activeObserver = new IntersectionObserver(
      (records) => {
        for (const record of records) {
          if (!record.isIntersecting) continue;
          const id = record.target.id;
          for (const link of links) {
            if (link.getAttribute("href") === `#${id}`) link.setAttribute("aria-current", "true");
            else link.removeAttribute("aria-current");
          }
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );

    for (const section of sections) activeObserver.observe(section);
  }
}
