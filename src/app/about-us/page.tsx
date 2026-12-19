import React from "react";
import Link from "next/link";
import { BookOpen, Globe2, GraduationCap, ShieldCheck } from "lucide-react";

export default function AboutUsPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 space-y-10">
      <div className="rounded-2xl border border-stone-border bg-paper p-6 sm:p-10 shadow-xs space-y-4">
        <p className="text-xs font-bold uppercase tracking-widest text-terracotta">About Us</p>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink">
          Connecting Indian &amp; Global Learners With Genuine Books
        </h1>
        <p className="text-base text-ink-muted leading-relaxed">
          Headquartered in New Delhi&apos;s historic Daryaganj book district,{" "}
          <strong>BookVault India</strong> is a modern academic, competitive exam, and general
          literature storefront built for students, university libraries, coaching institutions, and
          international readers.
        </p>
        <p className="text-base text-ink-muted leading-relaxed">
          Modelled on wholesale-grade catalogue discoverability with direct-to-reader pricing, we
          source 100% new, publisher-authenticated editions across 15 core categories — from NCERT,
          CBSE, ICSE, IB, and Cambridge IGCSE to UPSC, IIT-JEE, NEET, engineering, medical, law, and
          computer science monographs.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {[
          {
            icon: ShieldCheck,
            title: "Direct Publisher Sourcing",
            body: "Every title is verifiable by ISBN-10 and ISBN-13 and ships in Condition: New.",
          },
          {
            icon: GraduationCap,
            title: "Academic & Exam Depth",
            body: "Over 15 curated disciplines covering Indian boards, international curricula, and professional certifications.",
          },
          {
            icon: Globe2,
            title: "India + International Checkout",
            body: "Pay in INR via Razorpay (UPI, Netbanking, Cards) or in USD, EUR, GBP, and AED via Stripe.",
          },
          {
            icon: BookOpen,
            title: "Institutional & Bulk Supply",
            body: "Dedicated volume tiers, GST tax invoices, and export invoicing for schools and universities.",
          },
        ].map((item) => (
          <div
            key={item.title}
            className="rounded-2xl border border-stone-border bg-paper p-6 shadow-xs space-y-2"
          >
            <item.icon className="h-6 w-6 text-terracotta" />
            <h2 className="font-serif text-lg font-bold text-ink">{item.title}</h2>
            <p className="text-sm text-ink-muted">{item.body}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/browse"
          className="rounded-xl bg-ink px-6 py-3 text-sm font-bold text-white hover:bg-terracotta"
        >
          Browse Catalogue
        </Link>
        <Link
          href="/contact-us"
          className="rounded-xl border border-stone-border bg-paper px-6 py-3 text-sm font-bold text-ink hover:bg-sand"
        >
          Contact Our Team
        </Link>
      </div>
    </div>
  );
}
