"use client";

import React, { useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import { FAQ_ITEMS } from "@/data/mockDb";

export default function FaqsPage() {
  const [search, setSearch] = useState("");
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const filtered = FAQ_ITEMS.filter(
    (f) =>
      f.q.toLowerCase().includes(search.toLowerCase()) ||
      f.a.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 space-y-8">
      <div className="border-b border-stone-border pb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-terracotta">Help Center</p>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink mt-1">
          Frequently Asked Questions
        </h1>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-ink-muted" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search questions (e.g., Razorpay, Stripe, bulk discount, ISBN)..."
          className="w-full rounded-xl border border-stone-border bg-paper py-2.5 pl-10 pr-4 text-sm outline-none focus:border-terracotta"
        />
      </div>

      <div className="space-y-3">
        {filtered.map((item, idx) => {
          const open = openIndex === idx;
          return (
            <div
              key={item.q}
              className="rounded-2xl border border-stone-border bg-paper shadow-xs overflow-hidden"
            >
              <button
                onClick={() => setOpenIndex(open ? null : idx)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-serif text-base font-bold text-ink hover:bg-cream/60 cursor-pointer"
              >
                <span>{item.q}</span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
                />
              </button>
              {open && (
                <div className="border-t border-stone-border/70 bg-cream/40 px-5 py-4 text-sm text-ink-muted leading-relaxed">
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
