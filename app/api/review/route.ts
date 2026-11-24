import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getReviewsCollection } from "@/lib/firebase-admin";

export const runtime = "nodejs";

type ReviewSubmission = { name?: unknown; rating?: unknown; review?: unknown };

export async function GET() {
  try {
    const snapshot = await getReviewsCollection()
      .where("status", "==", "approved")
      .orderBy("createdAt", "desc")
      .limit(30)
      .get();

    const reviews = snapshot.docs.map((doc) => {
      const data = doc.data();
      return { id: doc.id, name: data.name, rating: data.rating, review: data.review };
    });

    return NextResponse.json({ reviews });
  } catch (error) {
    console.error("Failed to load approved reviews from Firestore:", error);
    return NextResponse.json({ error: "Reviews are temporarily unavailable." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  let body: ReviewSubmission;
  try {
    body = (await request.json()) as ReviewSubmission;
  } catch {
    return NextResponse.json({ error: "Please submit a valid review." }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const review = typeof body.review === "string" ? body.review.trim() : "";
  const rating = Number(body.rating);

  if (!name || name.length > 80 || !Number.isInteger(rating) || rating < 1 || rating > 5 || !review || review.length > 2000) {
    return NextResponse.json({ error: "Enter your name, choose 1–5 stars, and keep your review under 2,000 characters." }, { status: 400 });
  }

  try {
    await getReviewsCollection().add({
      name,
      rating,
      review,
      status: "pending",
      createdAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({ message: "Thanks for your review! It has been sent for approval." });
  } catch (error) {
    console.error("Failed to save review in Firestore:", error);
    return NextResponse.json({ error: "We could not save your review. Please try again later." }, { status: 503 });
  }
}
