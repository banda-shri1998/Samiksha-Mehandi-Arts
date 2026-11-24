"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";

type PendingReview = {
  id: string;
  name: string;
  rating: number;
  review: string;
  submittedAt: string | null;
};

export default function ReviewModerationPage() {
  const [authenticated, setAuthenticated] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [password, setPassword] = useState("");
  const [reviews, setReviews] = useState<PendingReview[]>([]);
  const [loading, setLoading] = useState(false);
  const [workingId, setWorkingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    fetch("/api/admin/session", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Could not check the admin session.");
        return (await response.json()) as { authenticated: boolean };
      })
      .then(({ authenticated: isAuthenticated }) => setAuthenticated(isAuthenticated))
      .catch((error) => setNotice({ type: "error", text: error instanceof Error ? error.message : "Could not check the admin session." }))
      .finally(() => setCheckingSession(false));
  }, []);

  async function loadReviews() {
    setLoading(true);
    setNotice(null);
    try {
      const response = await fetch("/api/admin/reviews", { cache: "no-store" });
      const result = (await response.json()) as { reviews?: PendingReview[]; error?: string };
      if (!response.ok) throw new Error(result.error ?? "Could not load pending reviews.");
      setReviews(result.reviews ?? []);
    } catch (error) {
      setNotice({ type: "error", text: error instanceof Error ? error.message : "Could not load pending reviews." });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (authenticated) void loadReviews();
    // loadReviews is intentionally called when the session changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authenticated]);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice(null);
    try {
      const response = await fetch("/api/admin/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Could not sign in.");
      setPassword("");
      setAuthenticated(true);
    } catch (error) {
      setNotice({ type: "error", text: error instanceof Error ? error.message : "Could not sign in." });
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/session", { method: "DELETE" });
    setAuthenticated(false);
    setReviews([]);
    setNotice(null);
  }

  async function moderateReview(reviewId: string, status: "approved" | "rejected") {
    setWorkingId(reviewId);
    setNotice(null);
    try {
      const response = await fetch("/api/admin/reviews", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: reviewId, status }),
      });
      const result = (await response.json()) as { message?: string; error?: string };
      if (!response.ok) throw new Error(result.error ?? "Could not update this review.");
      setReviews((current) => current.filter((review) => review.id !== reviewId));
      setNotice({ type: "success", text: result.message ?? "Review updated." });
    } catch (error) {
      setNotice({ type: "error", text: error instanceof Error ? error.message : "Could not update this review." });
    } finally {
      setWorkingId(null);
    }
  }

  return (
    <main className="min-h-screen bg-[#f9f3ee] px-4 py-12 text-stone-800 sm:py-16">
      <div className="mx-auto max-w-4xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#a06a45]">Samiksha Mehandi Arts</p>
            <h1 className="mt-2 text-3xl font-black text-stone-900 sm:text-4xl">Review moderation</h1>
          </div>
          {authenticated && <Button variant="outline" onClick={handleLogout} className="rounded-full border-[#d8b99d]">Sign out</Button>}
        </header>

        {notice && <p role="status" aria-live="polite" className={`mb-5 rounded-xl px-4 py-3 text-sm font-medium ${notice.type === "success" ? "bg-green-50 text-green-800" : "bg-red-50 text-red-700"}`}>{notice.text}</p>}

        {checkingSession ? (
          <p className="rounded-3xl border border-[#eadccf] bg-white p-7 text-stone-600">Checking access…</p>
        ) : !authenticated ? (
          <section className="rounded-3xl border border-[#eadccf] bg-white p-7 text-center shadow-sm sm:p-10">
            <h2 className="text-xl font-bold text-stone-900">Enter the admin password</h2>
            <p className="mt-2 text-stone-600">This page is for the site owner to approve or reject submitted reviews.</p>
            <form className="mx-auto mt-6 flex max-w-md flex-col gap-3 sm:flex-row" onSubmit={handleLogin}>
              <label className="sr-only" htmlFor="admin-password">Admin password</label>
              <input id="admin-password" type="password" autoComplete="current-password" required maxLength={256} value={password} onChange={(event) => setPassword(event.target.value)} className="min-w-0 flex-1 rounded-xl border border-stone-300 bg-white px-4 py-3 text-stone-900 outline-none focus:border-[#b88d68] focus:ring-2 focus:ring-[#f1dfd0]" />
              <Button type="submit" className="rounded-full bg-[#7c4d2c] px-6 text-white hover:bg-[#633d25]">Continue</Button>
            </form>
          </section>
        ) : (
          <>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#eadccf] bg-white px-5 py-4">
              <p className="text-sm text-stone-600">You’re signed in to the review moderation page.</p>
              <Button variant="outline" disabled={loading} onClick={() => void loadReviews()} className="rounded-full border-[#d8b99d]">Refresh</Button>
            </div>

            {loading ? (
              <p className="rounded-3xl border border-[#eadccf] bg-white p-7 text-stone-600">Loading pending reviews…</p>
            ) : reviews.length === 0 ? (
              <div className="rounded-3xl border border-[#eadccf] bg-white p-10 text-center text-stone-600">No pending reviews right now.</div>
            ) : (
              <div className="space-y-5">
                {reviews.map((review) => (
                  <article key={review.id} className="rounded-3xl border border-[#eadccf] bg-white p-6 shadow-sm sm:p-8">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <h2 className="text-xl font-bold text-stone-900">{review.name}</h2>
                        <p className="mt-1 text-sm text-stone-500">{review.submittedAt ? new Date(review.submittedAt).toLocaleString() : "Recently submitted"}</p>
                      </div>
                      <div className="text-lg text-amber-600" aria-label={`${review.rating} out of 5 stars`}>{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</div>
                    </div>
                    <p className="mt-5 whitespace-pre-wrap leading-7 text-stone-700">{review.review}</p>
                    <div className="mt-6 flex flex-wrap gap-3">
                      <Button disabled={workingId === review.id} onClick={() => void moderateReview(review.id, "approved")} className="rounded-full bg-[#7c4d2c] px-5 text-white hover:bg-[#633d25]">{workingId === review.id ? "Saving…" : "Approve & publish"}</Button>
                      <Button disabled={workingId === review.id} variant="outline" onClick={() => void moderateReview(review.id, "rejected")} className="rounded-full border-[#d8b99d] text-[#633d25]">Reject</Button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
