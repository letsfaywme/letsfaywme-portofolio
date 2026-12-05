const GATE_KEY = "fayakun-loader-done";

function gateAlreadyPassed(): boolean {
  try {
    return sessionStorage.getItem(GATE_KEY) === "1";
  } catch {
    return false;
  }
}

function markGatePassed(): void {
  try {
    sessionStorage.setItem(GATE_KEY, "1");
  } catch {
    /* private mode: the gate simply runs again */
  }
}

export function initLoader(): void {
  const loader = document.querySelector<HTMLElement>("[data-loader]");
  if (!loader || loader.dataset.init === "1") return;
  loader.dataset.init = "1";

  const hero = document.getElementById("home");

  const dismiss = () => {
    loader.dataset.state = "done";
    loader.hidden = true;
    if (hero) hero.dataset.ready = "1";
    window.dispatchEvent(new Event("loader:done"));
  };

  // The 2 s gate belongs to the first document load only. A client-side
  // navigation back to the home page must not re-show it.
  if (gateAlreadyPassed()) {
    dismiss();
    return;
  }

  markGatePassed();

  window.setTimeout(() => {
    loader.dataset.state = "done";

    window.setTimeout(dismiss, 900);
  }, 2000);
}
