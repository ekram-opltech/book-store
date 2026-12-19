import React from "react";
import { Globe, PackageCheck, Tablet, Truck } from "lucide-react";

export default function ShippingPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 space-y-8">
      <div className="border-b border-stone-border pb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-terracotta">
          Shipping &amp; Delivery
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink mt-1">
          Domestic India &amp; International Shipping Zones
        </h1>
      </div>

      <div className="rounded-2xl border border-stone-border bg-paper p-5 sm:p-6 shadow-xs overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-stone-border text-ink-muted uppercase text-xs">
              <th className="py-3 pr-4">Shipping Zone</th>
              <th className="py-3 px-4">Countries / Regions</th>
              <th className="py-3 px-4">Courier</th>
              <th className="py-3 px-4">Rate (INR Base)</th>
              <th className="py-3 pl-4">Estimated Transit</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-border/60">
            <tr>
              <td className="py-3.5 pr-4 font-bold text-ink">Domestic India</td>
              <td className="py-3.5 px-4">All 28 States &amp; 8 UTs</td>
              <td className="py-3.5 px-4">BlueDart / Delhivery</td>
              <td className="py-3.5 px-4 font-semibold text-forest">FREE ₹999+ (₹79 below)</td>
              <td className="py-3.5 pl-4">2–5 business days</td>
            </tr>
            <tr>
              <td className="py-3.5 pr-4 font-bold text-ink">Zone 1 (Middle East &amp; Asia)</td>
              <td className="py-3.5 px-4">UAE, Singapore, Malaysia, Qatar</td>
              <td className="py-3.5 px-4">Aramex / DHL</td>
              <td className="py-3.5 px-4">₹750 flat</td>
              <td className="py-3.5 pl-4">4–6 business days</td>
            </tr>
            <tr>
              <td className="py-3.5 pr-4 font-bold text-ink">Zone 1 (UK &amp; North America)</td>
              <td className="py-3.5 px-4">United Kingdom, USA, Canada</td>
              <td className="py-3.5 px-4">DHL Express</td>
              <td className="py-3.5 px-4">₹950 – ₹1,100</td>
              <td className="py-3.5 pl-4">5–8 business days</td>
            </tr>
            <tr>
              <td className="py-3.5 pr-4 font-bold text-ink">Zone 2 &amp; Rest of World</td>
              <td className="py-3.5 px-4">EU, Australia, Japan &amp; 40+ nations</td>
              <td className="py-3.5 px-4">DHL Express</td>
              <td className="py-3.5 px-4">₹1,050 – ₹1,450</td>
              <td className="py-3.5 pl-4">6–10 business days</td>
            </tr>
            <tr>
              <td className="py-3.5 pr-4 font-bold text-ink">Digital Editions</td>
              <td className="py-3.5 px-4">Worldwide (E-book &amp; Audiobook)</td>
              <td className="py-3.5 px-4">Instant Download</td>
              <td className="py-3.5 px-4 font-bold text-forest">₹0 (Always Free)</td>
              <td className="py-3.5 pl-4">Immediate</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs sm:text-sm">
        {[
          {
            icon: Truck,
            title: "Moisture-Proof Packaging",
            body: "Corner guards and kraft-wrap protect hardcovers and exam compendiums in transit.",
          },
          {
            icon: Globe,
            title: "Customs & Export Invoices",
            body: "International parcels carry commercial export invoices; local destination import duties (if applicable) are paid by the buyer.",
          },
          {
            icon: Tablet,
            title: "Zero Digital Shipping",
            body: "E-books and Audiobooks never incur shipping charges regardless of destination country.",
          },
        ].map((c) => (
          <div
            key={c.title}
            className="rounded-2xl border border-stone-border bg-paper p-5 shadow-xs space-y-2"
          >
            <c.icon className="h-5 w-5 text-terracotta" />
            <h2 className="font-serif font-bold text-ink">{c.title}</h2>
            <p className="text-ink-muted text-xs leading-relaxed">{c.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
