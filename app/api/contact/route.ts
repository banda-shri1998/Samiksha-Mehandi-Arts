import { NextResponse } from "next/server";

export const runtime = "nodejs";

type ContactSubmission = {
  name?: unknown;
  email?: unknown;
  phone?: unknown;
  preferredContact?: unknown;
  message?: unknown;
};

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function POST(request: Request) {
  let parsedBody: unknown;

  try {
    const contentType = request.headers.get("content-type") ?? "";
    if (contentType.includes("application/json")) {
      parsedBody = await request.json();
    } else if (
      contentType.includes("application/x-www-form-urlencoded") ||
      contentType.includes("multipart/form-data")
    ) {
      parsedBody = Object.fromEntries(await request.formData());
    } else {
      return NextResponse.json(
        { error: "Please submit a valid enquiry." },
        { status: 400 },
      );
    }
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
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";
  const preferredContact =
    typeof body.preferredContact === "string"
      ? body.preferredContact.trim()
      : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const phoneDigits = phone.replace(/\D/g, "");
  const contactMethodIsValid = ["WhatsApp", "Phone call", "Email"].includes(
    preferredContact,
  );
  const phoneIsRequired = preferredContact !== "Email";
  const phoneIsValid =
    phone.length <= 25 &&
    (phone
      ? phoneDigits.length >= 7 && phoneDigits.length <= 15
      : !phoneIsRequired);

  if (
    !name ||
    name.length > 100 ||
    !isValidEmail(email) ||
    email.length > 254 ||
    !phoneIsValid ||
    !contactMethodIsValid ||
    !message ||
    message.length > 5000
  ) {
    return NextResponse.json(
      {
        error:
          "Check your name, email, phone number, preferred contact method, and event details, then try again.",
      },
      { status: 400 },
    );
  }

  const apiKey = process.env.BREVO_API_KEY;
  const fromEmail = process.env.BREVO_FROM_EMAIL;
  const fromName = process.env.BREVO_FROM_NAME || "Samiksha Mehandi Arts";
  const toEmail = process.env.CONTACT_EMAIL_TO;

  if (!apiKey || !fromEmail || !toEmail) {
    return NextResponse.json(
      {
        error:
          "Enquiries are temporarily unavailable. Please contact us on WhatsApp.",
      },
      { status: 503 },
    );
  }

  try {
    const templateId = Number(process.env.BREVO_TEMPLATE_ID);
    const inquiryResponse = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-key": apiKey,
        accept: "application/json",
      },
      body: JSON.stringify({
        sender: { name: fromName, email: fromEmail },
        to: [{ email: toEmail }],
        replyTo: { email, name },
        subject: `New contact enquiry from Website: ${name}`,
        textContent: `New contact enquiry from the website\n\nName: ${name}\nEmail: ${email}\nPhone: ${phone || "Not provided"}\nPreferred contact: ${preferredContact}\n\nEvent details:\n${message}`,
      }),
    });

    if (!inquiryResponse.ok) {
      const details = await inquiryResponse.text();
      console.error(
        "Brevo rejected the contact enquiry:",
        inquiryResponse.status,
        details,
      );
      return NextResponse.json(
        { error: "We could not send your enquiry. Please try WhatsApp instead." },
        { status: 502 },
      );
    }

    const inquiryResult = (await inquiryResponse.json()) as { messageId?: string };
    if (!inquiryResult.messageId) {
      console.error("Brevo accepted the enquiry without returning a message ID.");
      return NextResponse.json(
        { error: "We could not confirm delivery. Please try WhatsApp instead." },
        { status: 502 },
      );
    }

    const confirmationBody = Number.isInteger(templateId) && templateId > 0
      ? {
          sender: { name: fromName, email: fromEmail },
          to: [{ email, name }],
          replyTo: { email: toEmail, name: fromName },
          templateId,
          params: { name },
        }
      : {
          sender: { name: fromName, email: fromEmail },
          to: [{ email, name }],
          replyTo: { email: toEmail, name: fromName },
          subject: "We received your enquiry — Samiksha Mehandi Arts",
          textContent: `Hi ${name},\n\nThanks for contacting Samiksha Mehandi Arts. We received your enquiry and will follow up using your preferred contact method: ${preferredContact}.\n\nRegards,\n${fromName}`,
        };

    try {
      const confirmationResponse = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "api-key": apiKey,
          accept: "application/json",
        },
        body: JSON.stringify(confirmationBody),
      });
      if (!confirmationResponse.ok) {
        console.error("Brevo could not send the visitor confirmation:", confirmationResponse.status, await confirmationResponse.text());
      }
    } catch (confirmationError) {
      console.error("Failed to send the visitor confirmation:", confirmationError);
    }

    return NextResponse.json({
      message:
        "Thanks! Your enquiry has been sent. We will get back to you soon.",
    });
  } catch (error) {
    console.error("Failed to send contact enquiry through Brevo:", error);
    return NextResponse.json(
      {
        error: "We could not send your enquiry. Please try WhatsApp instead.",
      },
      { status: 502 },
    );
  }
}
