import type { APIRoute } from "astro";
import { Resend } from "resend";
import { ContactEmailHtml } from "@/lib/contact-email";

export const prerender = false;

const TO_EMAIL = "fayakunachmadisa2010@gmail.com";
const FROM_EMAIL = "contact@letsfaywme.my.id";
const FROM_NAME = "Fayakun";

function json(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export const POST: APIRoute = async ({ request }) => {
  const apiKey = process.env.RESEND_API_KEY || "";
  if (!apiKey) {
    return json({ error: "Resend API key not configured" }, 500);
  }

  try {
    const body = await request.json();
    const { name, email, subject, message } = body ?? {};

    if (!name || !email || !message) {
      return json({ error: "Missing required fields" }, 400);
    }

    const html = ContactEmailHtml({
      name,
      email,
      subject: subject || "No subject",
      message,
    });

    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: `${FROM_NAME} <${FROM_EMAIL}>`,
      to: TO_EMAIL,
      replyTo: email,
      subject: `[Portfolio Contact] ${subject || "New Message"} — ${name}`,
      html,
      text: `Name: ${name}\nEmail: ${email}\nSubject: ${subject || "(no subject)"}\n\nMessage:\n${message}`,
    });

    if (error) {
      return json({ error: error.message }, 400);
    }

    return json({ success: true }, 200);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal server error";
    return json({ error: message }, 500);
  }
};
