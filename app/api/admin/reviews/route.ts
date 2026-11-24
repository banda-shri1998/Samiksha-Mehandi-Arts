import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getReviewsCollection } from "@/lib/firebase-admin";
import { hasReviewAdminSession, hasSameOrigin } from "@/lib/review-admin-session";

export const runtime = "nodejs";

function authorizeAdmin(request: Request) {
  if (!process.env.REVIEW_ADMIN_PASSWORD) {
    return NextResponse.json({ error: "Review moderation is not configured." }, { status: 503 });
  }
  if (!hasReviewAdminSession(request)) {
    return NextResponse.json({ error: "Enter the admin password to manage reviews." }, { status: 401 });
  }
  return null;
}

export async function GET(request: Request) {
  const unauthorized = authorizeAdmin(request);
  if (unauthorized) return unauthorized;

  try {
    const snapshot = await getReviewsCollection()
      .where("status", "==", "pending")
      .orderBy("createdAt", "desc")
      .limit(50)
      .get();

    const reviews = snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        name: data.name,
        rating: data.rating,
        review: data.review,
        submittedAt: data.createdAt?.toDate?.().toISOString() ?? null,
      };
    });

    return NextResponse.json({ reviews });
  } catch (error) {
    console.error("Failed to load pending reviews:", error);
    return NextResponse.json({ error: "Pending reviews could not be loaded." }, { status: 503 });
  }
}

export async function PATCH(request: Request) {
  const unauthorized = authorizeAdmin(request);
  if (unauthorized) return unauthorized;
  if (!hasSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  let body: { id?: unknown; status?: unknown };
  try {
    body = (await request.json()) as { id?: unknown; status?: unknown };
  } catch {
    return NextResponse.json({ error: "Please submit a valid moderation action." }, { status: 400 });
  }

  const id = typeof body.id === "string" ? body.id.trim() : "";
  const status = body.status;
  if (!id || id.length > 150 || (status !== "approved" && status !== "rejected")) {
    return NextResponse.json({ error: "Choose a valid review and action." }, { status: 400 });
  }

  try {
    const review = getReviewsCollection().doc(id);
    const snapshot = await review.get();
    if (!snapshot.exists) {
      return NextResponse.json({ error: "That review could not be found." }, { status: 404 });
    }
    if (snapshot.get("status") !== "pending") {
      return NextResponse.json({ error: "That review has already been moderated." }, { status: 409 });
    }

    await review.update({
      status,
      moderatedAt: FieldValue.serverTimestamp(),
      moderatedBy: "password-authenticated admin",
    });

    return NextResponse.json({ message: status === "approved" ? "Review approved and published." : "Review rejected." });
  } catch (error) {
    console.error("Failed to moderate review:", error);
    return NextResponse.json({ error: "That review could not be updated." }, { status: 503 });
  }
}
