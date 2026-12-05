export function initContact(): void {
  const form = document.querySelector<HTMLFormElement>("[data-contact-form]");
  if (!form || form.dataset.init === "1") return;
  form.dataset.init = "1";

  const submit = form.querySelector<HTMLButtonElement>("[type=submit]");
  const label = submit?.querySelector<HTMLElement>("[data-submit-label]");
  const spinner = submit?.querySelector<HTMLElement>("[data-submit-spinner]");
  const toast = document.querySelector<HTMLElement>("[data-toast]");
  const close = toast?.querySelector<HTMLButtonElement>("[data-toast-close]");
  const originalLabel = label?.textContent ?? "Send Message";
  let toastTimer = 0;

  const hideToast = () => {
    if (!toast) return;
    window.clearTimeout(toastTimer);
    delete toast.dataset.visible;
  };

  const showToast = (state: "success" | "error") => {
    if (!toast) return;
    toast.dataset.state = state;
    toast.dataset.visible = "1";
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(hideToast, state === "error" ? 6000 : 4000);
  };

  const setPending = (pending: boolean) => {
    if (submit) {
      submit.disabled = pending;
      submit.setAttribute("aria-busy", pending ? "true" : "false");
    }
    if (label) label.textContent = pending ? "Sending..." : originalLabel;
    if (spinner) spinner.hidden = !pending;
  };

  close?.addEventListener("click", hideToast);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    setPending(true);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });

      if (!response.ok) {
        showToast("error");
        return;
      }

      form.reset();
      showToast("success");
    } catch {
      showToast("error");
    } finally {
      setPending(false);
    }
  });
}
