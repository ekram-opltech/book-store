"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BookMarked, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { CATEGORIES } from "@/data/categories";
import { useStore } from "@/context/StoreContext";

export function Footer() {
  const { showToast } = useStore();
  const [email, setEmail] = useState("");

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    showToast(`Subscribed ${email} to New Arrivals & Exam Alerts`);
    setEmail("");
  };

  return (
    <footer className="border-t border-stone-border bg-ink text-slate-200 mt-16">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-5">
          {/* Brand & Newsletter */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-terracotta text-white">
                <BookMarked className="h-5 w-5" />
              </div>
              <div>
                <span className="block font-serif text-xl font-bold text-white leading-none">
                  BookVault India
                </span>
                <span className="text-[11px] uppercase tracking-widest text-amber-300">
                  Academic • Competitive • Global
                </span>
              </div>
            </Link>

            <p className="text-sm text-slate-300 max-w-md leading-relaxed">
              India&apos;s trusted online bookstore for university textbooks, competitive exams
              (UPSC, IIT-JEE, NEET, CAT), school boards (NCERT, CBSE, IB, IGCSE), and global
              literature — with multi-currency checkout and worldwide delivery.
            </p>

            <div className="space-y-2 text-xs text-slate-300">
              <p className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-amber-400 shrink-0" />
                47/2 Ansari Road, Daryaganj Book Market, New Delhi 110002, India
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-amber-400 shrink-0" />
                +91 11 4089 2210 (Mon–Sat, 9:30 AM – 7:00 PM IST)
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-amber-400 shrink-0" />
                support@bookvault.in
              </p>
            </div>

            <form onSubmit={handleSubscribe} className="pt-2 max-w-md">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                Get New Arrival & Bulk Discount Alerts
              </label>
              <div className="flex gap-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  required
                  className="flex-1 rounded-lg border border-white/15 bg-white/10 px-3.5 py-2 text-sm text-white placeholder:text-slate-400 focus:border-amber-400 focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-terracotta px-4 py-2 text-sm font-semibold text-white hover:bg-terracotta-dark transition-colors cursor-pointer"
                >
                  Join
                </button>
              </div>
            </form>
          </div>

          {/* Company & Info Pages (exact required links) */}
          <div>
            <h3 className="font-serif text-sm font-bold uppercase tracking-wider text-white mb-4">
              About & Company
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>
                <Link href="/about-us" className="hover:text-amber-300 transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/our-product" className="hover:text-amber-300 transition-colors">
                  Our Product
                </Link>
              </li>
              <li>
                <Link href="/our-location" className="hover:text-amber-300 transition-colors">
                  Our Location
                </Link>
              </li>
              <li>
                <Link href="/minimums-discounts" className="hover:text-amber-300 transition-colors">
                  Minimums & Discounts
                </Link>
              </li>
              <li>
                <Link href="/contact-us" className="hover:text-amber-300 transition-colors">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Service & Legal (exact required links) */}
          <div>
            <h3 className="font-serif text-sm font-bold uppercase tracking-wider text-white mb-4">
              Customer Service
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>
                <Link href="/customer-service" className="hover:text-amber-300 transition-colors">
                  Customer Service
                </Link>
              </li>
              <li>
                <Link href="/shipping" className="hover:text-amber-300 transition-colors">
                  Shipping & Export Zones
                </Link>
              </li>
              <li>
                <Link href="/faqs" className="hover:text-amber-300 transition-colors">
                  FAQs
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-amber-300 transition-colors">
                  Privacy & Legal
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-amber-300 transition-colors">
                  Terms of Use
                </Link>
              </li>
            </ul>
          </div>

          {/* Top Categories */}
          <div>
            <h3 className="font-serif text-sm font-bold uppercase tracking-wider text-white mb-4">
              Popular Categories
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              {CATEGORIES.slice(0, 6).map((c) => (
                <li key={c.id}>
                  <Link
                    href={`/browse?category=${c.slug}`}
                    className="hover:text-amber-300 transition-colors line-clamp-1"
                  >
                    {c.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/browse" className="text-amber-300 font-semibold hover:underline">
                  View all 15 categories →
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400">
          <p>© 2026 BookVault India Pvt. Ltd. All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1 rounded bg-white/10 px-2.5 py-1 text-slate-200">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              Razorpay (India UPI/Cards)
            </span>
            <span className="rounded bg-white/10 px-2.5 py-1 text-slate-200">
              Stripe (USD/EUR/GBP)
            </span>
            <span className="rounded bg-white/10 px-2.5 py-1 text-slate-200">
              GST & Export Invoicing
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
