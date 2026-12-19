import React from "react";
import { Clock, Mail, MapPin, Phone } from "lucide-react";

export default function OurLocationPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 space-y-8">
      <div className="border-b border-stone-border pb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-terracotta">Our Location</p>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink mt-1">
          New Delhi Flagship &amp; Fulfillment Hub
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-stone-border bg-paper p-6 shadow-xs space-y-4">
          <h2 className="font-serif text-xl font-bold text-ink">Headquarters &amp; Warehouse</h2>
          <div className="space-y-3 text-sm text-ink-muted">
            <p className="flex items-start gap-2.5">
              <MapPin className="h-5 w-5 text-terracotta shrink-0 mt-0.5" />
              <span>
                <strong className="text-ink block">BookVault India Pvt. Ltd.</strong>
                47/2 Ansari Road, Daryaganj Book Market,
                <br />
                New Delhi — 110002, Delhi, India
              </span>
            </p>
            <p className="flex items-center gap-2.5">
              <Phone className="h-5 w-5 text-terracotta shrink-0" />
              +91 11 4089 2210 / +91 98200 10001
            </p>
            <p className="flex items-center gap-2.5">
              <Mail className="h-5 w-5 text-terracotta shrink-0" />
              support@bookvault.in
            </p>
            <p className="flex items-center gap-2.5">
              <Clock className="h-5 w-5 text-terracotta shrink-0" />
              Monday – Saturday: 9:30 AM – 7:00 PM IST
            </p>
          </div>
        </div>

        {/* Clean visual map card */}
        <div className="rounded-2xl border border-stone-border bg-gradient-to-br from-sand to-cream p-6 flex flex-col justify-between min-h-[260px]">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-ink px-3 py-1 text-xs font-bold text-white">
              28.6469° N, 77.2410° E
            </span>
            <span className="rounded-full bg-forest-light px-3 py-1 text-xs font-bold text-forest">
              Pickup Available
            </span>
          </div>
          <div className="my-auto text-center py-8">
            <MapPin className="mx-auto h-10 w-10 text-terracotta mb-2" />
            <p className="font-serif text-lg font-bold text-ink">
              Daryaganj Literary District, New Delhi
            </p>
            <p className="text-xs text-ink-muted mt-1">
              Walk-in institutional pickups &amp; courier dispatch hub
            </p>
          </div>
          <div className="text-center text-xs text-ink-muted border-t border-stone-border pt-3">
            Secondary Regional Dispatch: Bengaluru (Indiranagar) &amp; Mumbai (Fort)
          </div>
        </div>
      </div>
    </div>
  );
}
