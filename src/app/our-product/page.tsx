import React from "react";
import Link from "next/link";
import { BookOpen, Headphones, Layers, Tablet } from "lucide-react";

export default function OurProductPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 space-y-8">
      <div className="border-b border-stone-border pb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-terracotta">Our Product</p>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink mt-1">
          Formats, Editions &amp; Quality Standards
        </h1>
        <p className="mt-2 text-base text-ink-muted">
          Every listing includes verified ISBN-10/ISBN-13, publisher, edition, language, country of
          origin, and multiple reading formats.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {[
          {
            icon: BookOpen,
            title: "Paperback & Hardcover (New Condition)",
            desc: "Publisher-sealed editions inspected for crisp binding, high-grade paper, and intact ISBN barcodes.",
          },
          {
            icon: Tablet,
            title: "E-Books (Instant Digital Delivery)",
            desc: "Zero shipping charges. Downloadable EPUB/PDF access directly inside your User Dashboard.",
          },
          {
            icon: Headphones,
            title: "Unabridged Audiobooks",
            desc: "Studio-narrated editions across self-help, business, finance, and classic literature.",
          },
          {
            icon: Layers,
            title: "Indian & International Editions",
            desc: "Low-cost Indian student editions alongside imported UK/US/European reference hardcovers.",
          },
        ].map((f) => (
          <div
            key={f.title}
            className="rounded-2xl border border-stone-border bg-paper p-6 shadow-xs space-y-2"
          >
            <f.icon className="h-6 w-6 text-terracotta" />
            <h2 className="font-serif text-lg font-bold text-ink">{f.title}</h2>
            <p className="text-sm text-ink-muted">{f.desc}</p>
          </div>
        ))}
      </div>

      <Link
        href="/browse"
        className="inline-block rounded-xl bg-ink px-6 py-3 text-sm font-bold text-white hover:bg-terracotta"
      >
        Explore Formats in Browse →
      </Link>
    </div>
  );
}
