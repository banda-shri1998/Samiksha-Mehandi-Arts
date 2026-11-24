"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Facebook,
  Instagram,
  MapPin,
  MessageCircle,
  Palette,
  Play,
  Quote,
  Sparkles,
  Star,
  Youtube,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import HeroArt from "../public/images/Gemini_Generated_Image_8njrgb8njrgb8njr.jpeg";
import { Header } from "@/components/ui/Header";

const services = [
  {
    title: "Bridal Mehndi",
    description:
      "Elegant bridal patterns, personalised initials, and heirloom-inspired detailing for your big day.",
    icon: Sparkles,
  },
  {
    title: "Mehndi Classes",
    description:
      "Learn mehndi artistry with classes for aspiring artists and anyone who loves the craft.",
    icon: Palette,
  },
  {
    title: "Festive Rangoli",
    description:
      "Colour-rich floor art that brings warmth and celebration to weddings, poojas, and family gatherings.",
    icon: Palette,
  },
  {
    title: "Custom Events",
    description:
      "Tailored designs for birthdays, baby showers, corporate events, and cultural celebrations.",
    icon: CalendarDays,
  },
];

const processSteps = [
  "Share your occasion, theme, and preferred colour story.",
  "Receive a design concept and final quote for your event.",
  "Enjoy beautiful, handcrafted art created with care and precision.",
];

const reasons = [
  "Professional mehndi artistry and classes by Vidya Raj Guled.",
  "Over 3 years of experience creating designs for special occasions.",
  "More than 300 clients have trusted Samiksha Mehandi Arts.",
];

const testimonials = [
  {
    name: "Priya S.",
    text: "The bridal mehndi was stunning and so detailed. Everyone complimented the design and the finish was beautiful.",
  },
  {
    name: "Neha M.",
    text: "Samiksha created a gorgeous festive rangoli for our home puja. It looked elegant, vibrant, and exactly like our vision.",
  },
  {
    name: "Ritika P.",
    text: "Professional, punctual, and highly creative. The artwork added such a special touch to our celebration.",
  },
];

const faqs = [
  {
    question: "How far in advance should I book?",
    answer:
      "We recommend booking 2-4 weeks ahead for bridal and event work, especially during festival seasons.",
  },
  {
    question: "Do you create custom designs?",
    answer:
      "Yes. We work with themes, initials, motifs, and personal ideas to design a look that feels unique to your celebration.",
  },
  {
    question: "Do you provide both mehndi and rangoli services?",
    answer:
      "Absolutely. We offer elegant mehndi artistry as well as vibrant floor art for weddings and festive occasions.",
  },
];

export default function LandingPage() {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [testimonialIndex, setTestimonialIndex] = useState(0);
  const [approvedReviews, setApprovedReviews] = useState<Array<{ id: string; name: string; rating: number; review: string }>>([]);
  const [isSendingEnquiry, setIsSendingEnquiry] = useState(false);
  const [preferredContact, setPreferredContact] = useState("WhatsApp");
  const [enquiryStatus, setEnquiryStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [isSendingReview, setIsSendingReview] = useState(false);
  const [reviewStatus, setReviewStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const testimonialSlides = [
    ...testimonials.map(({ name, text }) => ({ id: `sample-${name}`, name, text, rating: null as number | null })),
    ...approvedReviews.map(({ id, name, rating, review }) => ({ id, name, text: review, rating })),
  ];

  useEffect(() => {
    setTestimonialIndex((index) => Math.min(index, Math.max(0, testimonialSlides.length - 1)));
  }, [testimonialSlides.length]);

  useEffect(() => {
    if (window.localStorage.getItem("site-theme") === "dark") setTheme("dark");
  }, []);

  useEffect(() => {
    fetch("/api/review")
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then((data: { reviews?: Array<{ id: string; name: string; rating: number; review: string }> }) => {
        setApprovedReviews(data.reviews ?? []);
      })
      .catch(() => {
        // Keep the existing testimonials visible when reviews are unavailable.
      });
  }, []);

  function toggleTheme() {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    window.localStorage.setItem("site-theme", nextTheme);
  }

  async function handleReviewSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    setIsSendingReview(true);
    setReviewStatus(null);

    try {
      const response = await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.get("reviewerName"),
          rating: formData.get("rating"),
          review: formData.get("reviewText"),
        }),
      });
      const result = (await response.json()) as {
        message?: string;
        error?: string;
      };
      if (!response.ok) {
        setReviewStatus({
          type: "error",
          message: result.error ?? "We could not submit your review.",
        });
        return;
      }
      form.reset();
      setPreferredContact("WhatsApp");
      setReviewStatus({
        type: "success",
        message: result.message ?? "Thanks! Your review was submitted.",
      });
    } catch {
      setReviewStatus({
        type: "error",
        message: "Unable to reach the server. Please try again later.",
      });
    } finally {
      setIsSendingReview(false);
    }
  }

  async function handleContactSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);

    setIsSendingEnquiry(true);
    setEnquiryStatus(null);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.get("name"),
          email: formData.get("email"),
          phone: formData.get("phone"),
          preferredContact: formData.get("preferredContact"),
          message: formData.get("message"),
        }),
      });
      const result = (await response.json()) as {
        message?: string;
        error?: string;
      };

      if (!response.ok) {
        setEnquiryStatus({
          type: "error",
          message:
            result.error ?? "We could not send your enquiry. Please try again.",
        });
        return;
      }

      form.reset();
      setEnquiryStatus({
        type: "success",
        message: result.message ?? "Thanks! Your enquiry has been sent.",
      });
    } catch {
      setEnquiryStatus({
        type: "error",
        message:
          "Unable to reach the server. Please try again or contact us on WhatsApp.",
      });
    } finally {
      setIsSendingEnquiry(false);
    }
  }

  return (
    <div className={`site-shell min-h-screen ${theme === "dark" ? "theme-dark" : "theme-light"}`}>
      <Header theme={theme} onToggleTheme={toggleTheme} />

      <main className="pt-24">
        <section id="home" className="relative overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-80 bg-gradient-to-b from-[#f5e3d0] to-transparent" />
          <div className="container relative mx-auto px-4 py-16 md:py-20">
            <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
              <div className="max-w-xl">
                <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#d8b99d] bg-white/80 px-4 py-2 text-sm font-medium text-[#7c4d2c] shadow-sm backdrop-blur-sm">
                  <Star className="h-4 w-4 fill-current" />
                  Professional mehndi artist & classes in Kolhapur
                </div>

                <h1 className="text-4xl font-black leading-tight text-stone-900 md:text-5xl lg:text-6xl">
                  Exquisite mehndi and rangoli for your most special
                  celebrations.
                </h1>
                <p className="mt-6 text-lg text-stone-700 md:text-xl">
                  Vidya Raj Guled brings over 3 years of mehndi artistry
                  experience to celebrations and classes in Kolhapur.
                </p>

                <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                  <Link href="#contact">
                    <Button className="rounded-full bg-[#7c4d2c] px-6 py-6 text-base font-semibold text-white shadow-lg shadow-[#7c4d2c]/20 transition hover:bg-[#633d25]">
                      Book Your Design
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>

                <div className="mt-10 grid grid-cols-3 gap-4 text-left">
                  {[
                    ["300+", "Clients served"],
                    ["3+", "Years of experience"],
                    ["Classes", "Learn mehndi art"],
                  ].map(([value, label]) => (
                    <div
                      key={label}
                      className="rounded-2xl border border-[#ead7c5] bg-white/90 p-4 shadow-sm"
                    >
                      <div className="text-2xl font-black text-[#4d2e1b]">
                        {value}
                      </div>
                      <div className="mt-1 text-sm text-stone-600">{label}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="relative">
                <div className="absolute -left-8 top-8 h-32 w-32 rounded-full bg-[#f0caa9]/70 blur-3xl" />
                <div className="absolute -right-4 bottom-8 h-32 w-32 rounded-full bg-[#d9b693]/60 blur-3xl" />
                <div className="relative rounded-[2rem] border border-[#f0dfd1] bg-white p-3 shadow-[0_30px_80px_rgba(120,88,60,0.18)]">
                  <div className="overflow-hidden rounded-[1.5rem]">
                    <Image
                      src={HeroArt}
                      alt="Bridal mehndi and festive artwork"
                      width={700}
                      height={820}
                      className="h-[560px] w-full object-cover"
                      priority
                    />
                  </div>
                </div>
                <div className="absolute -bottom-5 left-5 rounded-2xl border border-[#efdfd0] bg-white px-4 py-3 shadow-lg">
                  <div className="flex items-center gap-2 text-sm font-semibold text-stone-700">
                    <CheckCircle2 className="h-5 w-5 text-[#7c4d2c]" />
                    Trusted for weddings & festivals
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="services" className="bg-white py-20">
          <div className="container mx-auto px-4">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#a06a45]">
                Our services
              </p>
              <h2 className="mt-4 text-3xl font-black text-stone-900 md:text-4xl">
                Artistry tailored for every celebration.
              </h2>
            </div>

            <div className="mt-12 grid gap-8 md:grid-cols-3">
              {services.map(({ title, description, icon: Icon }) => (
                <div
                  key={title}
                  className="rounded-[1.75rem] border border-stone-200 bg-[#fffaf7] p-7 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f4dfd0] text-[#7c4d2c]">
                    <Icon className="h-7 w-7" />
                  </div>
                  <h3 className="text-2xl font-bold text-stone-900">{title}</h3>
                  <p className="mt-4 text-base leading-7 text-stone-600">
                    {description}
                  </p>
                </div>
              ))}
            </div>

            
          </div>
        </section>

        <section className="bg-[#f3ece6] py-20">
          <div className="container mx-auto grid gap-10 px-4 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#a06a45]">
                Why choose us
              </p>
              <h2 className="mt-4 text-3xl font-black text-stone-900 md:text-4xl">
                Beautiful details, thoughtful service, and personal care.
              </h2>
            </div>

            <div className="space-y-5">
              {reasons.map((reason) => (
                <div
                  key={reason}
                  className="flex items-start gap-4 rounded-2xl bg-white p-5 shadow-sm"
                >
                  <div className="mt-1 rounded-full bg-[#f0d9c4] p-2 text-[#7c4d2c]">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                  <p className="text-lg text-stone-700">{reason}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="instagram" className="bg-[#f9f5f1] py-20">
          <div className="container mx-auto grid items-center gap-10 px-4 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#a06a45]">
                Latest from Instagram
              </p>
              <h2 className="mt-4 text-3xl font-black text-stone-900 md:text-4xl">
                A fresh look at Samiksha Mehandi Arts.
              </h2>
              <p className="mt-4 max-w-xl text-lg leading-8 text-stone-600">
                Follow Vidya Raj Guled for recent mehndi designs, client work,
                and class updates.
              </p>
              <a
                href="https://www.instagram.com/samikshamehandiarts_kolhapur/"
                target="_blank"
                rel="noreferrer"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#7c4d2c] px-6 py-3 font-semibold text-white shadow-lg shadow-[#7c4d2c]/20 transition hover:bg-z[#633d25]"
              >
                View Instagram profile
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>

            <div className="mx-auto w-full max-w-[420px] overflow-hidden rounded-[1.75rem] border border-[#eadccf] bg-white p-3 shadow-xl">
              <a
                href="https://www.instagram.com/samikshamehandiarts_kolhapur/reel/Dd_7qTMieGC/"
                target="_blank"
                rel="noreferrer"
                aria-label="View the latest mehndi portrait reel on Instagram"
                className="group relative block aspect-[9/16] overflow-hidden rounded-2xl bg-[#f3ece6]"
              >
                <Image
                  src="/images/instagram-latest-preview.jpg"
                  alt="Intricate mehndi portrait artwork from the latest Instagram reel"
                  fill
                  sizes="(max-width: 640px) 90vw, 420px"
                  className="object-cover transition duration-500 group-hover:scale-105"
                />
                <span className="absolute inset-0 flex items-center justify-center bg-stone-950/10 transition group-hover:bg-stone-950/20">
                  <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/95 text-[#7c4d2c] shadow-xl">
                    <Play className="ml-1 h-7 w-7 fill-current" />
                  </span>
                </span>
              </a>
              <div className="flex items-center justify-between gap-3 px-2 pt-4">
                <div>
                  <p className="font-semibold text-stone-900">Latest reel</p>
                  <p className="mt-1 text-sm text-stone-500">
                    Posted October 2, 2026
                  </p>
                </div>
                <a
                  href="https://www.instagram.com/samikshamehandiarts_kolhapur/reel/Dd_7qTMieGC/"
                  target="_blank"
                  rel="noreferrer"
                  className="shrink-0 rounded-full border border-[#d8b99d] px-4 py-2 text-sm font-semibold text-[#7c4d2c] transition hover:bg-[#f8efe7]"
                >
                  View reel
                </a>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-[#f9f5f1] py-20">
          <div className="container mx-auto px-4">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#a06a45]">
                How it works
              </p>
              <h2 className="mt-4 text-3xl font-black text-stone-900 md:text-4xl">
                From concept to celebration.
              </h2>
            </div>
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {processSteps.map((step, index) => (
                <div
                  key={step}
                  className="rounded-[1.5rem] border border-[#eadccf] bg-white p-7 shadow-sm"
                >
                  <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-[#f4dfd0] text-lg font-black text-[#7c4d2c]">
                    {index + 1}
                  </div>
                  <p className="text-lg leading-8 text-stone-700">{step}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="testimonials" className="bg-white py-20">
          <div className="container mx-auto px-4">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#a06a45]">
                Testimonials
              </p>
              <h2 className="mt-4 text-3xl font-black text-stone-900 md:text-4xl">
                Loved by families and couples alike.
              </h2>
            </div>

            <div className="mx-auto mt-12 max-w-3xl">
              <div className="overflow-hidden rounded-[1.75rem]">
                <div
                  className="flex transition-transform duration-500 ease-in-out"
                  style={{ transform: `translateX(-${testimonialIndex * 100}%)` }}
                  aria-live="polite"
                >
                  {testimonialSlides.map(({ id, name, text, rating }) => (
                    <article key={id} className="min-w-full rounded-[1.5rem] border border-stone-200 bg-[#fffaf7] p-7 shadow-sm sm:p-10">
                      {rating ? (
                        <div className="flex gap-1 text-amber-600" aria-label={`${rating} out of 5 stars`}>
                          {Array.from({ length: 5 }, (_, index) => <span key={index} aria-hidden="true">{index < rating ? "★" : "☆"}</span>)}
                        </div>
                      ) : <Quote className="h-8 w-8 text-[#b88d68]" />}
                      <p className="mt-5 min-h-28 text-lg leading-8 text-stone-700">“{text}”</p>
                      <div className="mt-6 border-t border-stone-200 pt-4 text-sm font-semibold text-stone-900">{name}</div>
                    </article>
                  ))}
                </div>
              </div>
              <div className="mt-5 flex items-center justify-center gap-5">
                <button
                  type="button"
                  onClick={() => setTestimonialIndex((index) => (index - 1 + testimonialSlides.length) % testimonialSlides.length)}
                  aria-label="Previous review"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#d8b99d] bg-[#fffaf7] text-[#7c4d2c] transition hover:bg-[#f4dfd0] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7c4d2c]"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <span className="min-w-16 text-center text-sm font-medium text-stone-600" aria-label={`Review ${testimonialIndex + 1} of ${testimonialSlides.length}`}>
                  {testimonialIndex + 1} / {testimonialSlides.length}
                </span>
                <button
                  type="button"
                  onClick={() => setTestimonialIndex((index) => (index + 1) % testimonialSlides.length)}
                  aria-label="Next review"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#d8b99d] bg-[#fffaf7] text-[#7c4d2c] transition hover:bg-[#f4dfd0] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7c4d2c]"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div id="review" className="mx-auto mt-14 max-w-2xl rounded-[1.75rem] border border-[#eadccf] bg-[#fffaf7] p-6 shadow-sm md:p-8">
              <div className="text-center">
                <h3 className="text-2xl font-bold text-stone-900">Share your experience</h3>
                <p className="mt-2 text-stone-600">Your review will be checked before it appears on this page.</p>
              </div>
              <form className="mt-6 space-y-5" onSubmit={handleReviewSubmit}>
                <div>
                  <label htmlFor="reviewerName" className="mb-2 block text-sm font-medium text-stone-700">Your name</label>
                  <input id="reviewerName" name="reviewerName" required maxLength={80} className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-stone-900 outline-none focus:border-[#b88d68] focus:ring-2 focus:ring-[#f1dfd0]" />
                </div>
                <fieldset>
                  <legend className="mb-2 text-sm font-medium text-stone-700">Your rating</legend>
                  <div className="review-stars flex justify-end gap-1" role="radiogroup" aria-label="Choose a star rating">
                    {[1, 2, 3, 4, 5].map((rating) => (
                      <label key={rating} className="group relative cursor-pointer">
                        <input className="peer sr-only" id={`rating-${rating}`} type="radio" name="rating" value={rating} required />
                        <span aria-hidden="true" className="review-star block text-3xl leading-none text-stone-300 transition-colors">★</span>
                        <span className="sr-only">{rating} {rating === 1 ? "star" : "stars"}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <div>
                  <label htmlFor="reviewText" className="mb-2 block text-sm font-medium text-stone-700">Your review</label>
                  <textarea id="reviewText" name="reviewText" rows={4} required maxLength={2000} className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-stone-900 outline-none focus:border-[#b88d68] focus:ring-2 focus:ring-[#f1dfd0]" />
                </div>
                <Button type="submit" disabled={isSendingReview} className="rounded-full bg-[#7c4d2c] px-6 py-5 font-semibold text-white hover:bg-[#633d25]">
                  {isSendingReview ? "Submitting..." : "Submit review"}
                </Button>
                {reviewStatus && <p role="status" aria-live="polite" className={`text-sm font-medium ${reviewStatus.type === "success" ? "text-green-800" : "text-red-700"}`}>{reviewStatus.message}</p>}
              </form>
            </div>
          </div>
        </section>

        <section className="bg-[#f3ece6] py-20">
          <div className="container mx-auto max-w-4xl px-4">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#a06a45]">
                Questions
              </p>
              <h2 className="mt-4 text-3xl font-black text-stone-900 md:text-4xl">
                Frequently asked questions.
              </h2>
            </div>

            <div className="mt-10 space-y-5">
              {faqs.map(({ question, answer }) => (
                <div
                  key={question}
                  className="rounded-2xl border border-[#e7dacc] bg-white p-6 shadow-sm"
                >
                  <h3 className="text-lg font-bold text-stone-900">
                    {question}
                  </h3>
                  <p className="mt-2 text-base leading-7 text-stone-600">
                    {answer}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
        <section id="contact" className="bg-white py-20">
          <div className="container mx-auto grid gap-10 px-4 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#a06a45]">
                Contact
              </p>
              <h2 className="mt-4 text-3xl font-black text-stone-900 md:text-4xl">
                Let’s create something memorable together.
              </h2>
              <div className="mt-8 space-y-4 text-stone-700">
                <div className="flex items-center gap-3">
                  <MapPin className="h-5 w-5 text-[#7c4d2c]" />
                  <span>Kolhapur, Maharashtra</span>
                </div>
                <div className="flex items-center gap-3">
                  <MessageCircle className="h-5 w-5 text-[#7c4d2c]" />
                  <a
                    href="https://wa.me/917499710062"
                    className="hover:text-[#7c4d2c]"
                  >
                    +91 74997 10062
                  </a>
                </div>
              </div>
            </div>

            <form
              action="/api/contact"
              method="post"
              className="rounded-[1.75rem] border border-stone-200 bg-[#fffaf7] p-6 shadow-sm md:p-8"
              onSubmit={handleContactSubmit}
            >
              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label
                    htmlFor="name"
                    className="mb-2 block text-sm font-medium text-stone-700"
                  >
                    Name
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-stone-900 outline-none transition focus:border-[#b88d68] focus:ring-2 focus:ring-[#f1dfd0]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-medium text-stone-700"
                  >
                    Email
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-stone-900 outline-none transition focus:border-[#b88d68] focus:ring-2 focus:ring-[#f1dfd0]"
                  />
                </div>
              </div>

              <div className="mt-5 grid gap-5 md:grid-cols-2">
                <div>
                  <label htmlFor="phone" className="mb-2 block text-sm font-medium text-stone-700">
                    Phone or WhatsApp number
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    required={preferredContact !== "Email"}
                    maxLength={25}
                    pattern="[0-9+(). -]{7,25}"
                    title="Enter a valid phone number, including country code if needed."
                    placeholder="+91 98765 43210"
                    className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-stone-900 outline-none transition focus:border-[#b88d68] focus:ring-2 focus:ring-[#f1dfd0]"
                  />
                </div>
                <div>
                  <label htmlFor="preferredContact" className="mb-2 block text-sm font-medium text-stone-700">
                    How should we contact you?
                  </label>
                  <select
                    id="preferredContact"
                    name="preferredContact"
                    value={preferredContact}
                    onChange={(event) => setPreferredContact(event.target.value)}
                    required
                    className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-stone-900 outline-none transition focus:border-[#b88d68] focus:ring-2 focus:ring-[#f1dfd0]"
                  >
                    <option>WhatsApp</option>
                    <option>Phone call</option>
                    <option>Email</option>
                  </select>
                </div>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="message"
                  className="mb-2 block text-sm font-medium text-stone-700"
                >
                  Event details
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={5}
                  required
                  className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-stone-900 outline-none transition focus:border-[#b88d68] focus:ring-2 focus:ring-[#f1dfd0]"
                />
                <p className="mt-2 text-sm text-stone-500">Your enquiry goes to Samiksha Mehandi Arts. We’ll follow up using your preferred contact method.</p>
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <Button
                  type="submit"
                  disabled={isSendingEnquiry}
                  className="rounded-full bg-[#7c4d2c] px-6 py-6 text-base font-semibold text-white shadow-lg shadow-[#7c4d2c]/20 hover:bg-[#633d25]"
                >
                  {isSendingEnquiry ? "Sending..." : "Send Enquiry"}
                </Button>
                <a
                  href="https://wa.me/917499710062?text=Hi%20Samiksha%20Mehandi%20Arts%2C%20I%20would%20like%20to%20book%20a%20custom%20design."
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center rounded-full border border-[#d8b99d] bg-white px-6 py-6 text-base font-semibold text-[#4d2e1b] transition hover:bg-[#f8efe7]"
                >
                  WhatsApp Us
                </a>
              </div>
              {enquiryStatus && (
                <p
                  role="status"
                  aria-live="polite"
                  className={`mt-4 text-sm font-medium ${
                    enquiryStatus.type === "success"
                      ? "text-green-800"
                      : "text-red-700"
                  }`}
                >
                  {enquiryStatus.message}
                </p>
              )}
            </form>
          </div>
        </section>

        <section id="social" className="bg-[#f7f2ee] py-16">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-black text-stone-900">
              Connect with us
            </h2>
            <div className="mt-8 flex justify-center gap-5">
              <a
                href="https://www.instagram.com/samikshamehandiarts_kolhapur/"
                target="_blank"
                rel="noreferrer"
                className="social-icon"
                aria-label="Instagram (opens in a new tab)"
                title="Instagram"
              >
                <Instagram aria-hidden="true" className="h-5 w-5" />
              </a>
              <span className="social-icon cursor-not-allowed opacity-50" aria-label="Facebook page link not set" title="Facebook page link not set">
                <Facebook aria-hidden="true" className="h-5 w-5" />
              </span>
              <a
                href="https://youtube.com/@samikshamehandiarts?si=fCBG7k9jM35LpdtS"
                target="_blank"
                rel="noreferrer"
                className="social-icon"
                aria-label="YouTube (opens in a new tab)"
                title="YouTube"
              >
                <Youtube aria-hidden="true" className="h-5 w-5" />
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-[#2f241e] py-8 text-white">
        <div className="container mx-auto flex flex-col items-center justify-between gap-3 px-4 text-center md:flex-row md:text-left">
          <p>
            © {new Date().getFullYear()} Samiksha Mehandi Arts. All rights
            reserved.
          </p>
          <p className="text-stone-300">Crafted for joyful celebrations.</p>
        </div>
      </footer>
    </div>
  );
}
