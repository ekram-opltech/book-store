"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  Globe2,
  GraduationCap,
  Layers,
  Percent,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { CATEGORIES } from "@/data/categories";
import { BookCard } from "@/components/BookCard";
import { BookCover } from "@/components/BookCover";

export default function HomePage() {
  const { books } = useStore();

  const newArrivals = books.filter((b) => b.isNewArrival).slice(0, 4);
  const bestSellers = books.filter((b) => b.isBestSeller).slice(0, 4);
  const heroFeatured = books.slice(0, 3);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-stone-border bg-gradient-to-br from-cream via-sand/70 to-amber-50/50">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-10 sm:py-14 lg:grid-cols-12 lg:py-16">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-terracotta/25 bg-terracotta/10 px-3.5 py-1 text-xs font-bold text-terracotta">
              <Sparkles className="h-3.5 w-3.5" />
              2026–27 Academic & Competitive Editions Live
            </div>

            <h1 className="font-serif text-3xl sm:text-5xl lg:text-[52px] font-bold leading-[1.12] tracking-tight text-ink">
              Textbooks, Exam Guides & Global Editions —{" "}
              <span className="text-terracotta">Priced for India & Beyond.</span>
            </h1>

            <p className="max-w-2xl text-base sm:text-lg text-ink-muted leading-relaxed">
              Search effortlessly by <strong>ISBN, Title, or Author</strong> across 15 specialized
              categories — from NCERT, CBSE, IB &amp; UPSC to MIT Press, Elsevier, and Penguin
              classics. Pay seamlessly in <strong>INR (Razorpay)</strong> or{" "}
              <strong>USD/EUR/GBP (Stripe)</strong>.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/browse"
                className="inline-flex items-center gap-2 rounded-xl bg-ink px-6 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-terracotta transition-colors"
              >
                Browse Full Catalogue
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/minimums-discounts"
                className="inline-flex items-center gap-2 rounded-xl border border-stone-border bg-paper px-5 py-3.5 text-sm font-bold text-ink hover:border-ink transition-colors"
              >
                <Percent className="h-4 w-4 text-forest" />
                Bulk &amp; Institutional Discounts
              </Link>
            </div>

            {/* Quick Price Bucket Pills */}
            <div className="pt-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted mb-2">
                Shop by INR Price Range:
              </p>
              <div className="flex flex-wrap gap-2">
                {[
                  { label: "Under ₹100", bucket: "under-100" },
                  { label: "₹100 – ₹200", bucket: "100-200" },
                  { label: "₹200 – ₹500", bucket: "200-500" },
                  { label: "₹500 – ₹1,000", bucket: "500-1000" },
                  { label: "Over ₹1,000", bucket: "over-1000" },
                ].map((b) => (
                  <Link
                    key={b.bucket}
                    href={`/browse?price=${b.bucket}`}
                    className="rounded-lg border border-stone-border bg-paper px-3 py-1.5 text-xs font-semibold text-ink hover:border-terracotta hover:text-terracotta transition-colors"
                  >
                    {b.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Hero Featured Covers Showcase */}
          <div className="lg:col-span-5">
            <div className="relative rounded-2xl border border-stone-border bg-paper/90 p-5 sm:p-6 shadow-xl">
              <div className="flex items-center justify-between border-b border-stone-border pb-3 mb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                  Featured Highlights
                </span>
                <span className="rounded-full bg-forest-light px-2.5 py-0.5 text-[11px] font-bold text-forest">
                  Up to 40% Off MRP
                </span>
              </div>
              <div className="grid grid-cols-3 gap-3 sm:gap-4">
                {heroFeatured.map((book) => (
                  <Link key={book.id} href={`/book/${book.slug}`} className="group block">
                    <BookCover book={book} size="md" className="group-hover:-translate-y-1" />
                    <p className="mt-2 font-serif text-xs font-bold text-ink line-clamp-1 group-hover:text-terracotta">
                      {book.title}
                    </p>
                    <p className="text-[11px] text-ink-muted truncate">{book.publisher}</p>
                  </Link>
                ))}
              </div>
              <div className="mt-4 flex items-center justify-between rounded-xl bg-cream px-4 py-2.5 text-xs">
                <span className="font-medium text-ink">Need 25+ copies for a college or school?</span>
                <Link href="/contact-us" className="font-bold text-terracotta hover:underline">
                  Request Quote →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Value Pillars */}
      <section className="border-b border-stone-border bg-paper">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-6 lg:grid-cols-4 lg:gap-6">
          {[
            {
              icon: ShieldCheck,
              title: "100% New & Genuine",
              desc: "Direct publisher editions with verified ISBNs",
            },
            {
              icon: Truck,
              title: "Pan-India & Global",
              desc: "Free India delivery ₹999+ • DHL/Aramex export",
            },
            {
              icon: Globe2,
              title: "INR, USD, EUR, GBP",
              desc: "Razorpay (UPI/Cards) & Stripe international",
            },
            {
              icon: Layers,
              title: "4 Book Formats",
              desc: "Paperback, Hardcover, E-book & Audiobook",
            },
          ].map((item) => (
            <div key={item.title} className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sand text-terracotta">
                <item.icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-ink">{item.title}</h3>
                <p className="text-xs text-ink-muted mt-0.5">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 15 Main Categories Explorer */}
      <section className="mx-auto max-w-7xl px-4 py-12">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-terracotta">
              Complete 15-Category Tree
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ink mt-1">
              Explore by Academic &amp; Reading Discipline
            </h2>
          </div>
          <Link
            href="/browse"
            className="text-sm font-bold text-terracotta hover:underline inline-flex items-center gap-1"
          >
            Browse with Filters <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {CATEGORIES.map((cat, index) => (
            <Link
              key={cat.id}
              href={`/browse?category=${cat.slug}`}
              className="group flex flex-col justify-between rounded-xl border border-stone-border bg-paper p-4 hover:border-terracotta hover:shadow-md transition-all"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-[11px] font-bold text-ink-muted">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="rounded-full bg-cream px-2 py-0.5 text-[10px] font-semibold text-ink-muted group-hover:bg-terracotta/10 group-hover:text-terracotta">
                    {cat.subcategories.length} sub
                  </span>
                </div>
                <h3 className="font-serif text-sm font-bold text-ink group-hover:text-terracotta leading-snug">
                  {cat.name}
                </h3>
                <p className="mt-1.5 text-[11px] text-ink-muted line-clamp-2">{cat.description}</p>
              </div>
              <span className="mt-3 text-[11px] font-bold text-terracotta opacity-80 group-hover:opacity-100">
                Explore →
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* New Arrivals Section */}
      <section className="mx-auto max-w-7xl px-4 py-8">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-forest">
              Fresh From Publishers
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ink mt-1">
              New Arrivals
            </h2>
          </div>
          <Link
            href="/new-arrivals"
            className="text-sm font-bold text-ink hover:text-terracotta inline-flex items-center gap-1"
          >
            View All New Arrivals <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {newArrivals.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      </section>

      {/* Best Sellers Section */}
      <section className="mx-auto max-w-7xl px-4 py-10">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-terracotta">
              Most Ordered Titles
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ink mt-1">
              Best Sellers
            </h2>
          </div>
          <Link
            href="/best-sellers"
            className="text-sm font-bold text-ink hover:text-terracotta inline-flex items-center gap-1"
          >
            View All Best Sellers <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {bestSellers.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      </section>

      {/* Curated Curricula & Institutional Callout */}
      <section className="mx-auto max-w-7xl px-4 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="rounded-2xl bg-ink p-7 text-white lg:col-span-2 flex flex-col justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-amber-300">
                <GraduationCap className="h-4 w-4" />
                Institutions, Libraries &amp; Bookstores
              </span>
              <h2 className="mt-4 font-serif text-2xl sm:text-3xl font-bold">
                Minimums &amp; Bulk Tier Discounts
              </h2>
              <p className="mt-2 text-sm text-slate-300 max-w-xl leading-relaxed">
                Zero minimum order value for individual readers. Colleges, coaching institutes, and
                corporate libraries get automatic tiered discounts up to 12% extra off, GST tax
                invoices, and palletized delivery.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/minimums-discounts"
                className="rounded-xl bg-terracotta px-5 py-2.5 text-sm font-bold text-white hover:bg-terracotta-dark transition-colors"
              >
                Calculate Bulk Savings
              </Link>
              <Link
                href="/shipping"
                className="rounded-xl border border-white/20 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
              >
                Shipping &amp; Export Zones
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-stone-border bg-paper p-7 flex flex-col justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-forest-light px-3 py-1 text-xs font-bold text-forest">
                <Award className="h-4 w-4" />
                Exam Season Spotlight
              </span>
              <h3 className="mt-4 font-serif text-xl font-bold text-ink">
                UPSC, IIT-JEE, NEET, IB &amp; Cambridge
              </h3>
              <p className="mt-2 text-sm text-ink-muted">
                Compare formats (Paperback, Hardcover, E-book, Audiobook) and filter by publisher,
                subject, edition, and country of origin.
              </p>
            </div>
            <div className="mt-6 space-y-2">
              <Link
                href="/browse?category=competitive-exams-entrance"
                className="flex items-center justify-between rounded-xl bg-cream px-4 py-2.5 text-xs font-bold text-ink hover:bg-sand"
              >
                <span>Competitive Exams Prep</span>
                <BookOpen className="h-4 w-4 text-terracotta" />
              </Link>
              <Link
                href="/browse?category=school-books-textbooks"
                className="flex items-center justify-between rounded-xl bg-cream px-4 py-2.5 text-xs font-bold text-ink hover:bg-sand"
              >
                <span>NCERT, CBSE, IB &amp; GCSE</span>
                <BookOpen className="h-4 w-4 text-forest" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
