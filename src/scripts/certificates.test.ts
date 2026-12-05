import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { getSlideSlot, initCertificates } from "./certificates";

describe("getSlideSlot", () => {
  it("marks the active card current", () => {
    expect(getSlideSlot(1, 1, 3)).toBe("current");
  });

  it("uses only prev/next when there are two cards", () => {
    expect(getSlideSlot(0, 0, 2)).toBe("current");
    expect(getSlideSlot(1, 0, 2)).toBe("next");
    expect(getSlideSlot(0, 1, 2)).toBe("prev");
    expect(getSlideSlot(1, 1, 2)).toBe("current");
  });

  it("wraps prev/next around a ring of three", () => {
    expect(getSlideSlot(2, 0, 3)).toBe("prev");
    expect(getSlideSlot(1, 0, 3)).toBe("next");
    expect(getSlideSlot(0, 2, 3)).toBe("next");
    expect(getSlideSlot(1, 2, 3)).toBe("prev");
  });

  it("hides cards outside the ring window", () => {
    expect(getSlideSlot(1, 0, 4)).toBe("next");
    expect(getSlideSlot(3, 0, 4)).toBe("prev");
    expect(getSlideSlot(2, 0, 4)).toBe("hidden");
  });
});

const MARKUP = `
  <div data-certificates>
    <div data-cert-card data-index="0"></div>
    <div data-cert-card data-index="1"></div>
    <button data-cert-prev></button>
    <button data-cert-next></button>
    <button data-cert-dot></button>
    <button data-cert-dot></button>
    <span data-cert-count>01 / 02</span>
  </div>`;

beforeEach(() => {
  document.body.innerHTML = MARKUP;
});

afterEach(() => {
  document.body.innerHTML = "";
});

describe("initCertificates", () => {
  it("marks the first card current on init", () => {
    initCertificates();
    const cards = document.querySelectorAll<HTMLElement>("[data-cert-card]");
    expect(cards[0].dataset.slot).toBe("current");
    expect(cards[1].dataset.slot).toBe("next");
    expect(document.querySelector("[data-cert-count]")!.textContent).toBe("01 / 02");
  });

  it("advances with next and returns with prev", () => {
    initCertificates();
    const cards = document.querySelectorAll<HTMLElement>("[data-cert-card]");

    document.querySelector<HTMLButtonElement>("[data-cert-next]")!.click();
    expect(cards[1].dataset.slot).toBe("current");
    expect(cards[0].dataset.slot).toBe("prev");
    expect(document.querySelector("[data-cert-count]")!.textContent).toBe("02 / 02");

    document.querySelector<HTMLButtonElement>("[data-cert-prev]")!.click();
    expect(cards[0].dataset.slot).toBe("current");
  });

  it("syncs aria-hidden with the active card", () => {
    initCertificates();
    const cards = document.querySelectorAll<HTMLElement>("[data-cert-card]");
    expect(cards[0].getAttribute("aria-hidden")).toBe("false");
    expect(cards[1].getAttribute("aria-hidden")).toBe("true");
  });

  it("moves to the clicked dot", () => {
    initCertificates();
    const dots = document.querySelectorAll<HTMLButtonElement>("[data-cert-dot]");
    dots[1].click();
    expect(document.querySelectorAll<HTMLElement>("[data-cert-card]")[1].dataset.slot).toBe("current");
    expect(dots[1].getAttribute("aria-current")).toBe("true");
  });
});
