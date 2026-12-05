import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { initContact } from "./contact";

const MARKUP = `
  <div data-toast></div>
  <form data-contact-form>
    <input name="name" />
    <input name="email" />
    <input name="subject" />
    <textarea name="message"></textarea>
    <button type="submit">
      <span data-submit-spinner hidden></span>
      <span data-submit-label>Send Message</span>
    </button>
  </form>`;

function submitForm() {
  document
    .querySelector("form")!
    .dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
}

function fillForm(): void {
  document.querySelector<HTMLInputElement>("input[name=name]")!.value = "Ahmad";
  document.querySelector<HTMLInputElement>("input[name=email]")!.value = "ahmad@example.com";
  document.querySelector<HTMLInputElement>("input[name=subject]")!.value = "Website";
  document.querySelector<HTMLTextAreaElement>("textarea[name=message]")!.value = "Hello";
}

beforeEach(() => {
  document.body.innerHTML = MARKUP;
  fillForm();
});

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
});

describe("initContact", () => {
  it("posts the four fields as JSON", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", fetchMock);
    initContact();

    submitForm();
    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/contact");
    expect(init.method).toBe("POST");
    expect(init.headers["Content-Type"]).toBe("application/json");
    expect(JSON.parse(init.body)).toEqual({
      name: "Ahmad",
      email: "ahmad@example.com",
      subject: "Website",
      message: "Hello",
    });
  });

  it("shows a success toast and resets the form", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true }));
    initContact();

    submitForm();
    const toast = document.querySelector<HTMLElement>("[data-toast]")!;
    await vi.waitFor(() => expect(toast.dataset.state).toBe("success"));
    expect(toast.dataset.visible).toBe("1");
    expect(document.querySelector<HTMLInputElement>("input[name=name]")!.value).toBe("");
  });

  it("shows an error toast when the request fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false }));
    initContact();

    submitForm();
    const toast = document.querySelector<HTMLElement>("[data-toast]")!;
    await vi.waitFor(() => expect(toast.dataset.state).toBe("error"));
    expect(document.querySelector<HTMLInputElement>("input[name=name]")!.value).toBe("Ahmad");
  });

  it("restores the submit button after the request settles", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true }));
    initContact();

    submitForm();
    const button = document.querySelector<HTMLButtonElement>("button[type=submit]")!;
    await vi.waitFor(() => expect(button.disabled).toBe(false));
    expect(button.querySelector("[data-submit-label]")!.textContent).toBe("Send Message");
  });
});
