"use client";

import { useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";

type GalleryItem = {
  id: number;
  src: string;
  alt: string;
};

const mehandiGallery: GalleryItem[] = [
  { id: 1, src: "/images/IMG-20250105-WA0001.jpg", alt: "Mehandi design 1" },
  { id: 2, src: "/images/IMG-20250105-WA0002.jpg", alt: "Mehandi design 2" },
  { id: 3, src: "/images/IMG-20250105-WA0003.jpg", alt: "Mehandi design 3" },
  { id: 4, src: "/images/IMG-20250105-WA0004.jpg", alt: "Mehandi design 4" },
  { id: 5, src: "/images/IMG-20250105-WA0005.jpg", alt: "Mehandi design 5" },
  { id: 6, src: "/images/IMG-20250105-WA0006.jpg", alt: "Mehandi design 6" },
  { id: 7, src: "/images/IMG-20250105-WA0007.jpg", alt: "Mehandi design 7" },
  { id: 8, src: "/images/IMG-20250105-WA0008.jpg", alt: "Mehandi design 8" },
  { id: 9, src: "/images/IMG-20250105-WA0009.jpg", alt: "Mehandi design 9" },
  { id: 10, src: "/images/IMG-20250105-WA0010.jpg", alt: "Mehandi design 10" },
  { id: 11, src: "/images/IMG-20250105-WA0011.jpg", alt: "Mehandi design 11" },
  { id: 12, src: "/images/IMG-20250105-WA0012.jpg", alt: "Mehandi design 12" },
  { id: 13, src: "/images/IMG-20250105-WA0013.jpg", alt: "Mehandi design 13" },
  { id: 14, src: "/images/IMG-20250105-WA0014.jpg", alt: "Mehandi design 14" },
  { id: 15, src: "/images/IMG-20250105-WA0015.jpg", alt: "Mehandi design 15" },
  { id: 16, src: "/images/IMG-20250105-WA0016.jpg", alt: "Mehandi design 16" },
];

const rangoliGallery: GalleryItem[] = [
  { id: 1, src: "/images/IMG-20250105-WA0001.jpg", alt: "Rangoli-inspired pattern 1" },
  { id: 2, src: "/images/IMG-20250105-WA0002.jpg", alt: "Rangoli-inspired pattern 2" },
  { id: 3, src: "/images/IMG-20250105-WA0003.jpg", alt: "Rangoli-inspired pattern 3" },
  { id: 4, src: "/images/IMG-20250105-WA0004.jpg", alt: "Rangoli-inspired pattern 4" },
  { id: 5, src: "/images/IMG-20250105-WA0005.jpg", alt: "Rangoli-inspired pattern 5" },
  { id: 6, src: "/images/IMG-20250105-WA0006.jpg", alt: "Rangoli-inspired pattern 6" },
];

export function Gallery() {
  const [activeTab, setActiveTab] = useState<"mehandi" | "rangoli">("mehandi");

  const galleryItems = activeTab === "mehandi" ? mehandiGallery : rangoliGallery;

  return (
    <div>
      <div className="mb-8 flex justify-center gap-4">
        <Button
          type="button"
          onClick={() => setActiveTab("mehandi")}
          className={`rounded-full px-6 py-2.5 text-sm font-semibold transition ${
            activeTab === "mehandi"
              ? "bg-[#7c4d2c] text-white shadow-lg shadow-[#7c4d2c]/20"
              : "bg-[#f4efe9] text-stone-700 hover:bg-[#ece0d5]"
          }`}
        >
          Mehandi
        </Button>
        <Button
          type="button"
          onClick={() => setActiveTab("rangoli")}
          className={`rounded-full px-6 py-2.5 text-sm font-semibold transition ${
            activeTab === "rangoli"
              ? "bg-[#7c4d2c] text-white shadow-lg shadow-[#7c4d2c]/20"
              : "bg-[#f4efe9] text-stone-700 hover:bg-[#ece0d5]"
          }`}
        >
          Rangoli
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {galleryItems.map((item) => (
          <div key={item.id} className="group overflow-hidden rounded-[1.5rem] border border-[#f0e0d2] bg-[#fffaf7] p-2 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
            <Image
              src={item.src}
              width={400}
              height={320}
              alt={item.alt}
              className="h-[260px] w-full rounded-[1rem] object-cover transition duration-300 group-hover:scale-[1.02]"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
