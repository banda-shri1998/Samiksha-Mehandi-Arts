"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";

const navItems = [
  { label: "Home", href: "#home" },
  { label: "Services", href: "#services" },
  { label: "Gallery", href: "#gallery" },
  { label: "Testimonials", href: "#testimonials" },
  { label: "Contact", href: "#contact" },
];

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`fixed z-50 w-full transition-all duration-300 ${
        isScrolled
          ? "border-b border-[#e6d8cb] bg-[#f7efe8]/90 backdrop-blur-md shadow-sm"
          : "bg-transparent"
      }`}
    >
      <div className="container mx-auto px-4 py-4">
        <nav className="flex items-center justify-between gap-4">
          <Link href="#home" className="flex items-center gap-3">
            <div className="overflow-hidden rounded-full border border-[#ead5c1] bg-white p-1 shadow-sm">
              <Image
                src="/images/Gemini_Generated_Image_783dc6783dc6783d.jpeg"
                alt="Samiksha Mehandi Arts logo"
                width={44}
                height={44}
                className="rounded-full object-cover"
              />
            </div>
            <div className={`text-lg font-black tracking-tight ${isScrolled ? "text-stone-900" : "text-stone-900"}`}>
              Samiksha Mehandi Arts
            </div>
          </Link>

          <ul className="hidden items-center gap-6 md:flex">
            {navItems.map((item) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  className={`text-sm font-medium transition-colors hover:text-[#7c4d2c] ${
                    isScrolled ? "text-stone-700" : "text-stone-700"
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <Link href="#contact" className="hidden md:inline-flex">
            <button className="rounded-full bg-[#7c4d2c] px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-[#7c4d2c]/20 transition hover:bg-[#633d25]">
              Book Now
            </button>
          </Link>
        </nav>
      </div>
    </header>
  );
}
