"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Mail, MapPin, Phone, Send } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export default function ContactUsPage() {
  const { showToast } = useStore();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("Bulk / Institutional Order Inquiry");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    showToast("Message sent to BookVault support team");
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 space-y-8">
      <div className="border-b border-stone-border pb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-terracotta">Contact Us</p>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink mt-1">
          Get in Touch With BookVault India
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 rounded-2xl border border-stone-border bg-paper p-6 sm:p-8 shadow-xs">
          {submitted ? (
            <div className="py-10 text-center space-y-3">
              <CheckCircle2 className="mx-auto h-12 w-12 text-forest" />
              <h2 className="font-serif text-2xl font-bold text-ink">Inquiry Received!</h2>
              <p className="text-sm text-ink-muted">
                Thank you, <strong>{name}</strong>. Our support desk has logged your inquiry and
                sent a confirmation copy to <strong>{email}</strong>.
              </p>
              <button
                onClick={() => {
                  setSubmitted(false);
                  setMessage("");
                }}
                className="rounded-xl bg-ink px-5 py-2.5 text-sm font-bold text-white cursor-pointer"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="font-serif text-xl font-bold text-ink">Send Us a Message</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-ink mb-1">Your Name</label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Bhavna Kumari"
                    className="w-full rounded-xl border border-stone-border bg-cream px-3.5 py-2.5 text-sm outline-none focus:border-terracotta"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-ink mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@institution.edu"
                    className="w-full rounded-xl border border-stone-border bg-cream px-3.5 py-2.5 text-sm outline-none focus:border-terracotta"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-ink mb-1">Topic</label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full rounded-xl border border-stone-border bg-cream px-3.5 py-2.5 text-sm outline-none focus:border-terracotta"
                >
                  <option>Bulk / Institutional Order Inquiry</option>
                  <option>Order Status / Tracking</option>
                  <option>International Shipping &amp; Customs</option>
                  <option>Publisher Partnership</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-ink mb-1">Message</label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share ISBNs, quantities, or your order number..."
                  className="w-full rounded-xl border border-stone-border bg-cream p-3.5 text-sm outline-none focus:border-terracotta"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-terracotta px-6 py-3 text-sm font-bold text-white hover:bg-terracotta-dark transition-colors cursor-pointer"
              >
                <Send className="h-4 w-4" />
                Submit Inquiry
              </button>
            </form>
          )}
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-stone-border bg-paper p-6 shadow-xs space-y-3 text-sm">
            <h3 className="font-serif text-lg font-bold text-ink">Direct Contact</h3>
            <p className="flex items-start gap-2.5 text-ink-muted">
              <MapPin className="h-4 w-4 text-terracotta shrink-0 mt-1" />
              47/2 Ansari Road, Daryaganj, New Delhi 110002, India
            </p>
            <p className="flex items-center gap-2.5 text-ink-muted">
              <Phone className="h-4 w-4 text-terracotta shrink-0" />
              +91 11 4089 2210
            </p>
            <p className="flex items-center gap-2.5 text-ink-muted">
              <Mail className="h-4 w-4 text-terracotta shrink-0" />
              support@bookvault.in
            </p>
          </div>

          <div className="rounded-2xl bg-ink p-6 text-white space-y-3">
            <h3 className="font-serif text-lg font-bold">Already Placed an Order?</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              For faster tracking, refunds, or GST invoice requests, open a ticket directly inside
              your User Dashboard Help Desk.
            </p>
            <Link
              href="/dashboard?tab=tickets"
              className="inline-block rounded-xl bg-terracotta px-4 py-2 text-xs font-bold text-white hover:bg-terracotta-dark"
            >
              Go to My Tickets →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
