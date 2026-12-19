import React from "react";
import Link from "next/link";
import { HelpCircle, Mail, Package, RotateCcw } from "lucide-react";

export default function CustomerServicePage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 space-y-8">
      <div className="border-b border-stone-border pb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-terracotta">
          Customer Service
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink mt-1">
          How Can We Help You Today?
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {[
          {
            icon: HelpCircle,
            title: "Help Desk Tickets (Dashboard)",
            desc: "Track support threads, request bulk GST quotes, or attach photos for damaged parcels.",
            href: "/dashboard?tab=tickets",
            cta: "Open My Tickets",
          },
          {
            icon: Package,
            title: "Track Past Orders & Invoices",
            desc: "Check live BlueDart, Delhivery, or DHL tracking IDs and download GST/Export PDFs.",
            href: "/dashboard?tab=orders",
            cta: "View Past Orders",
          },
          {
            icon: RotateCcw,
            title: "7-Day Replacement Guarantee",
            desc: "Damaged transit corners or misprinted pages are replaced free within 7 days of delivery.",
            href: "/faqs",
            cta: "Read Return FAQs",
          },
          {
            icon: Mail,
            title: "Contact Store Support",
            desc: "Reach our New Delhi desk Monday–Saturday, 9:30 AM – 7:00 PM IST.",
            href: "/contact-us",
            cta: "Send a Message",
          },
        ].map((card) => (
          <div
            key={card.title}
            className="rounded-2xl border border-stone-border bg-paper p-6 shadow-xs flex flex-col justify-between space-y-4"
          >
            <div>
              <card.icon className="h-6 w-6 text-terracotta mb-2" />
              <h2 className="font-serif text-lg font-bold text-ink">{card.title}</h2>
              <p className="text-sm text-ink-muted mt-1">{card.desc}</p>
            </div>
            <Link
              href={card.href}
              className="text-sm font-bold text-terracotta hover:underline inline-block"
            >
              {card.cta} →
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
