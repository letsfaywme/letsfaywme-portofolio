import { describe, it, expect } from "vitest";
import { ContactEmailHtml } from "./contact-email";

const escapeCases: [string, string][] = [
  ["<", "&lt;"],
  [">", "&gt;"],
  ["&", "&amp;"],
  ['"', "&quot;"],
  ["'", "&#39;"],
];

describe("ContactEmailHtml", () => {
  for (const [raw, escaped] of escapeCases) {
    it(`escapes ${JSON.stringify(raw)} in every field`, () => {
      const html = ContactEmailHtml({
        name: `n${raw}`,
        email: `e${raw}@example.com`,
        subject: `s${raw}`,
        message: `m${raw}`,
      });
      expect(html).toContain(escaped);
      expect(html).not.toContain(`>n${raw}<`);
    });
  }

  it("renders the client name, subject and message", () => {
    const html = ContactEmailHtml({
      name: "Ahmad",
      email: "ahmad@example.com",
      subject: "Website build",
      message: "Hello there",
    });
    expect(html).toContain("Ahmad");
    expect(html).toContain("Website build");
    expect(html).toContain("Hello there");
  });

  it("does not emit a raw script tag from the message", () => {
    const html = ContactEmailHtml({
      name: "x",
      email: "x@example.com",
      subject: "s",
      message: "<script>alert(1)</script>",
    });
    expect(html).not.toContain("<script>alert(1)</script>");
  });
});
