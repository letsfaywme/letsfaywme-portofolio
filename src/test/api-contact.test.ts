import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { POST } from "@/pages/api/contact";

const send = vi.fn();

vi.mock("resend", () => ({
  Resend: class {
    emails = { send };
  },
}));

function request(body: unknown): Request {
  return new Request("http://localhost/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  send.mockReset();
  vi.stubEnv("RESEND_API_KEY", "test-key");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("POST /api/contact", () => {
  it("rejects a body without required fields", async () => {
    const response = await POST({ request: request({}) } as Parameters<typeof POST>[0]);
    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({ error: "Missing required fields" });
  });

  it("fails when the API key is missing", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    const response = await POST({
      request: request({ name: "A", email: "a@b.c", message: "hi" }),
    } as Parameters<typeof POST>[0]);
    expect(response.status).toBe(500);
    await expect(response.json()).resolves.toEqual({
      error: "Resend API key not configured",
    });
  });

  it("sends the email and reports success", async () => {
    send.mockResolvedValue({ error: null });
    const response = await POST({
      request: request({
        name: "Ahmad",
        email: "ahmad@example.com",
        subject: "Website",
        message: "Hello",
      }),
    } as Parameters<typeof POST>[0]);

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ success: true });
    expect(send).toHaveBeenCalledTimes(1);

    const payload = send.mock.calls[0][0];
    expect(payload.to).toBe("fayakunachmadisa2010@gmail.com");
    expect(payload.replyTo).toBe("ahmad@example.com");
    expect(payload.subject).toBe("[Portfolio Contact] Website — Ahmad");
  });

  it("surfaces a Resend error as 400", async () => {
    send.mockResolvedValue({ error: { message: "domain not verified" } });
    const response = await POST({
      request: request({ name: "A", email: "a@b.c", message: "hi" }),
    } as Parameters<typeof POST>[0]);

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({ error: "domain not verified" });
  });
});
