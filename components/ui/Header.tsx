"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Moon, Sun } from "lucide-react";

const navItems = [
  { label: "Home", href: "#home" },
  { label: "Services", href: "#services" },
  { label: "Testimonials", href: "#testimonials" },
  { label: "Contact", href: "#contact" },
];

export function Header({ theme, onToggleTheme }: { theme: "light" | "dark"; onToggleTheme: () => void }) {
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
          ? "theme-header border-b backdrop-blur-md shadow-sm"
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
            <div className="theme-heading text-lg font-black tracking-tight">
              Samiksha Mehandi Arts
            </div>
          </Link>

          <ul className="hidden items-center gap-6 md:flex">
            {navItems.map((item) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  className="theme-copy text-sm font-medium transition-colors hover:text-[#7c4d2c]"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
              title={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
              className="theme-toggle inline-flex h-10 w-10 items-center justify-center rounded-full border transition"
            >
              {theme === "light" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            </button>
            <Link href="#contact" className="hidden md:inline-flex">
              <button className="rounded-full bg-[#7c4d2c] px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-[#7c4d2c]/20 transition hover:bg-[#633d25]">
                Book Now
              </button>
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
