import React from "react";

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 space-y-6">
      <div className="border-b border-stone-border pb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-terracotta">Legal</p>
        <h1 className="font-serif text-3xl font-bold text-ink mt-1">Terms of Use</h1>
        <p className="text-xs text-ink-muted mt-1">Effective: December 2026</p>
      </div>

      <div className="rounded-2xl border border-stone-border bg-paper p-6 sm:p-8 shadow-xs space-y-5 text-sm text-ink-muted leading-relaxed">
        <section className="space-y-1.5">
          <h2 className="font-serif text-lg font-bold text-ink">1. Pricing &amp; Multi-Currency</h2>
          <p>
            All book prices are anchored in Indian Rupees (INR). International currency displays
            (USD, EUR, GBP, AED) reflect daily exchange rates locked at checkout and verified
            server-side.
          </p>
        </section>
        <section className="space-y-1.5">
          <h2 className="font-serif text-lg font-bold text-ink">2. Cancellations &amp; Refunds</h2>
          <p>
            Orders in PAID or PROCESSING status can be cancelled prior to shipment from Past Orders.
            Approved refunds are issued back to the original Razorpay or Stripe payment method
            within 5–7 business days.
          </p>
        </section>
        <section className="space-y-1.5">
          <h2 className="font-serif text-lg font-bold text-ink">3. Governing Law</h2>
          <p>
            These terms are governed by the laws of India, with exclusive jurisdiction of courts in
            New Delhi.
          </p>
        </section>
      </div>
    </div>
  );
}
