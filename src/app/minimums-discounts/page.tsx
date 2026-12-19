"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Calculator, CheckCircle2 } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatPrice } from "@/lib/currency";

export default function MinimumsDiscountsPage() {
  const { currency } = useStore();
  const [orderValueINR, setOrderValueINR] = useState(6500);

  const discountPct =
    orderValueINR >= 25000 ? 12 : orderValueINR >= 15000 ? 10 : orderValueINR >= 5000 ? 5 : 0;
  const savingsINR = Math.round((orderValueINR * discountPct) / 100);
  const netINR = orderValueINR - savingsINR;

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 space-y-8">
      <div className="border-b border-stone-border pb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-terracotta">
          Minimums &amp; Discounts
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink mt-1">
          Retail Freedom &amp; Bulk Institutional Tiers
        </h1>
        <p className="mt-2 text-base text-ink-muted">
          No minimum order value for single-copy buyers. Automatic volume discounts apply at cart
          and checkout.
        </p>
      </div>

      {/* Discount Tiers Table */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { tier: "Retail Reader", min: "No Minimum", off: "Catalog Discounts (up to 40%)", perks: "Free India shipping ₹999+" },
          { tier: "Study Circle", min: "₹5,000+", off: "Extra 5% Off Cart", perks: "Free India shipping + GST bill" },
          { tier: "College / Library", min: "₹15,000+", off: "Extra 10% Off Cart", perks: "Priority dispatch + PO support" },
          { tier: "Enterprise Bulk", min: "₹25,000+", off: "Extra 12% Off Cart", perks: "Palletized / Export quote" },
        ].map((t) => (
          <div
            key={t.tier}
            className="rounded-2xl border border-stone-border bg-paper p-5 shadow-xs space-y-2"
          >
            <span className="text-xs font-bold uppercase tracking-wider text-terracotta">
              {t.tier}
            </span>
            <p className="font-serif text-xl font-bold text-ink">{t.min}</p>
            <p className="text-sm font-bold text-forest">{t.off}</p>
            <p className="text-xs text-ink-muted flex items-center gap-1 pt-1">
              <CheckCircle2 className="h-3.5 w-3.5 text-forest shrink-0" />
              {t.perks}
            </p>
          </div>
        ))}
      </div>

      {/* Interactive Bulk Savings Calculator */}
      <div className="rounded-2xl border border-stone-border bg-paper p-6 sm:p-8 shadow-xs space-y-4">
        <h2 className="font-serif text-xl font-bold text-ink flex items-center gap-2">
          <Calculator className="h-5 w-5 text-terracotta" />
          Interactive Bulk Discount Calculator
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div className="space-y-3">
            <label className="block text-xs font-bold text-ink">
              Estimated Cart Value (INR Base): {formatPrice(orderValueINR, currency)}
            </label>
            <input
              type="range"
              min={500}
              max={40000}
              step={500}
              value={orderValueINR}
              onChange={(e) => setOrderValueINR(Number(e.target.value))}
              className="w-full accent-terracotta"
            />
            <div className="flex justify-between text-[11px] text-ink-muted">
              <span>₹500</span>
              <span>₹15,000</span>
              <span>₹40,000</span>
            </div>
          </div>

          <div className="rounded-xl bg-cream border border-stone-border p-5 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-ink-muted">Extra Tier Discount:</span>
              <strong className="text-forest">{discountPct}% OFF</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-muted">Extra Savings:</span>
              <strong className="text-terracotta">-{formatPrice(savingsINR, currency)}</strong>
            </div>
            <div className="flex justify-between border-t border-stone-border pt-2 text-base">
              <span className="font-bold text-ink">Estimated Payable:</span>
              <strong className="text-ink">{formatPrice(netINR, currency)}</strong>
            </div>
          </div>
        </div>
        <Link
          href="/browse"
          className="inline-block rounded-xl bg-ink px-5 py-2.5 text-sm font-bold text-white hover:bg-terracotta"
        >
          Start Building Your Order →
        </Link>
      </div>
    </div>
  );
}
