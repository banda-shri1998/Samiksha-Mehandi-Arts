import { NextResponse } from "next/server";
import {
  clearReviewAdminCookie,
  createReviewAdminCookie,
  hasReviewAdminSession,
  hasSameOrigin,
  isReviewAdminPasswordValid,
} from "@/lib/review-admin-session";

export const runtime = "nodejs";

export async function GET(request: Request) {
  return NextResponse.json({ authenticated: hasReviewAdminSession(request) });
}

export async function POST(request: Request) {
  if (!hasSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  if (!process.env.REVIEW_ADMIN_PASSWORD) {
    return NextResponse.json({ error: "Review moderation is not configured." }, { status: 503 });
  }

  let body: { password?: unknown };
  try {
    body = (await request.json()) as { password?: unknown };
  } catch {
    return NextResponse.json({ error: "Enter the admin password." }, { status: 400 });
  }

  const password = typeof body.password === "string" ? body.password : "";
  if (!password || password.length > 256 || !isReviewAdminPasswordValid(password)) {
    return NextResponse.json({ error: "That password is not correct." }, { status: 401 });
  }

  const response = NextResponse.json({ authenticated: true });
  response.headers.set("Set-Cookie", createReviewAdminCookie());
  return response;
}

export async function DELETE(request: Request) {
  if (!hasSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const response = NextResponse.json({ authenticated: false });
  response.headers.set("Set-Cookie", clearReviewAdminCookie());
  return response;
}
