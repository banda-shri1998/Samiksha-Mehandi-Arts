import { NextResponse } from "next/server";
import { Resend } from "resend";

export const runtime = "nodejs";

type ContactSubmission = {
  name?: unknown;
  email?: unknown;
  message?: unknown;
};

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export async function POST(request: Request) {
  let parsedBody: unknown;

  try {
    parsedBody = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Please submit a valid enquiry." },
      { status: 400 },
    );
  }

  if (
    !parsedBody ||
    typeof parsedBody !== "object" ||
    Array.isArray(parsedBody)
  ) {
    return NextResponse.json(
      { error: "Please submit a valid enquiry." },
      { status: 400 },
    );
  }

  const body = parsedBody as ContactSubmission;
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";

  if (
    !name ||
    name.length > 100 ||
    !isValidEmail(email) ||
    email.length > 254 ||
    !message ||
    message.length > 5000
  ) {
    return NextResponse.json(
      { error: "Please enter a valid name, email, and message (up to 5,000 characters)." },
      { status: 400 },
    );
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  const to = process.env.CONTACT_EMAIL_TO;

  if (!apiKey || !from || !to) {
    console.error(
      "Contact email is not configured. Set RESEND_API_KEY, RESEND_FROM_EMAIL, and CONTACT_EMAIL_TO.",
    );
    return NextResponse.json(
      { error: "Enquiries are temporarily unavailable. Please contact us on WhatsApp." },
      { status: 503 },
    );
  }

  try {
    const resend = new Resend(apiKey);
    const { data, error } = await resend.emails.send({
      from,
      to,
      replyTo: email,
      subject: "New website enquiry",
      text: `Name: ${name}\nEmail: ${email}\n\nEvent details:\n${message}`,
      html: `<h2>New website enquiry</h2><p><strong>Name:</strong> ${escapeHtml(name)}</p><p><strong>Email:</strong> ${escapeHtml(email)}</p><p><strong>Event details:</strong></p><p>${escapeHtml(message).replace(/\n/g, "<br>")}</p>`,
    });

    if (error) {
      console.error("Resend rejected the contact enquiry:", error);
      return NextResponse.json(
        { error: "We could not send your enquiry. Please try WhatsApp instead." },
        { status: 502 },
      );
    }

    if (!data?.id) {
      console.error("Resend accepted the request without returning an email ID.");
      return NextResponse.json(
        { error: "We could not confirm delivery. Please try WhatsApp instead." },
        { status: 502 },
      );
    }

    return NextResponse.json({ message: "Thanks! Your enquiry has been sent." });
  } catch (error) {
    console.error("Failed to send contact enquiry through Resend:", error);
    return NextResponse.json(
      { error: "We could not send your enquiry. Please try WhatsApp instead." },
      { status: 502 },
    );
  }
}
