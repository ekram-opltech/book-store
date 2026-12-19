import React from "react";

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 space-y-6">
      <div className="border-b border-stone-border pb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-terracotta">Legal</p>
        <h1 className="font-serif text-3xl font-bold text-ink mt-1">
          Privacy &amp; Legal Policy
        </h1>
        <p className="text-xs text-ink-muted mt-1">Last updated: December 2026</p>
      </div>

      <div className="rounded-2xl border border-stone-border bg-paper p-6 sm:p-8 shadow-xs space-y-5 text-sm text-ink-muted leading-relaxed">
        <section className="space-y-1.5">
          <h2 className="font-serif text-lg font-bold text-ink">1. Authentication &amp; Cookies</h2>
          <p>
            BookVault India uses httpOnly, Secure, SameSite=Lax JWT cookies for session
            authentication. We never store authentication tokens in browser localStorage.
          </p>
        </section>
        <section className="space-y-1.5">
          <h2 className="font-serif text-lg font-bold text-ink">2. Payment Data Security</h2>
          <p>
            All card, UPI, and netbanking credentials are processed directly by PCI-DSS Level 1
            certified gateways — Razorpay (India) and Stripe (International). No card numbers or CVV
            data ever touch our servers.
          </p>
        </section>
        <section className="space-y-1.5">
          <h2 className="font-serif text-lg font-bold text-ink">3. Data Deletion &amp; Rights</h2>
          <p>
            Customers may review, export, or request deletion of their profile and addresses from{" "}
            <strong>Dashboard &gt; My Profile</strong> or by emailing support@bookvault.in.
          </p>
        </section>
      </div>
    </div>
  );
}
