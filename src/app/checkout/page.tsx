"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  CreditCard,
  Globe,
  Lock,
  Printer,
  ShieldCheck,
  Smartphone,
  Truck,
  XCircle,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { CURRENCIES, convertFromINR, formatINR, formatPrice } from "@/lib/currency";
import { CurrencyCode, Order, PaymentProvider } from "@/types/bookstore";
import { BookCover } from "@/components/BookCover";

const DESTINATION_COUNTRIES: {
  code: string;
  name: string;
  currency: CurrencyCode;
  zone: string;
  shippingINR: number;
  eta: string;
  provider: PaymentProvider;
}[] = [
  {
    code: "IN",
    name: "India (Domestic)",
    currency: "INR",
    zone: "Domestic India",
    shippingINR: 0,
    eta: "2–4 business days (BlueDart / Delhivery)",
    provider: "RAZORPAY",
  },
  {
    code: "US",
    name: "United States",
    currency: "USD",
    zone: "Zone 1 International",
    shippingINR: 1100,
    eta: "5–8 business days (DHL Express)",
    provider: "STRIPE",
  },
  {
    code: "GB",
    name: "United Kingdom",
    currency: "GBP",
    zone: "Zone 1 International",
    shippingINR: 950,
    eta: "5–7 business days (DHL Express)",
    provider: "STRIPE",
  },
  {
    code: "DE",
    name: "Germany / European Union",
    currency: "EUR",
    zone: "Zone 2 International",
    shippingINR: 1050,
    eta: "6–9 business days (DHL Express)",
    provider: "STRIPE",
  },
  {
    code: "AE",
    name: "United Arab Emirates",
    currency: "AED",
    zone: "Zone 1 Middle East",
    shippingINR: 750,
    eta: "4–6 business days (Aramex)",
    provider: "STRIPE",
  },
];

export default function CheckoutPage() {
  const {
    role,
    setRole,
    cart,
    books,
    currency,
    setCurrency,
    addresses,
    addAddress,
    placeOrder,
    currentUserName,
    currentUserEmail,
  } = useStore();

  const [countryCode, setCountryCode] = useState<string>(
    currency === "INR" ? "IN" : CURRENCIES[currency].countryCode
  );
  const selectedDest =
    DESTINATION_COUNTRIES.find((d) => d.code === countryCode) || DESTINATION_COUNTRIES[0];

  const [selectedAddressId, setSelectedAddressId] = useState<string>(addresses[0]?.id || "");
  const [showNewAddr, setShowNewAddr] = useState(false);
  const [newAddr, setNewAddr] = useState({
    label: "New Delivery Address",
    name: currentUserName,
    phone: "+91 98000 00000",
    line1: "",
    city: "",
    state: "",
    pincode: "",
  });

  const [indiaMethod, setIndiaMethod] = useState<"RAZORPAY" | "COD">("RAZORPAY");
  const [intlMethod, setIntlMethod] = useState<"STRIPE" | "PAYPAL">("STRIPE");

  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentFailureMsg, setPaymentFailureMsg] = useState<string | null>(null);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  const lines = cart
    .map((item) => {
      const book = books.find((b) => b.id === item.bookId);
      return book ? { ...item, book } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const subtotalINR = lines.reduce((sum, l) => sum + l.book.price * l.quantity, 0);
  const onlyDigital =
    lines.length > 0 &&
    lines.every((l) => l.book.format === "E-book" || l.book.format === "Audiobook");
  const discountINR =
    subtotalINR >= 15000
      ? Math.round(subtotalINR * 0.1)
      : subtotalINR >= 5000
        ? Math.round(subtotalINR * 0.05)
        : 0;

  const baseShippingINR = onlyDigital
    ? 0
    : countryCode === "IN"
      ? subtotalINR >= 999
        ? 0
        : 79
      : selectedDest.shippingINR;

  // Books are GST-exempt in India (0%); export orders carry 0% GST
  const taxINR = 0;
  const totalINR = Math.max(0, subtotalINR - discountINR + baseShippingINR + taxINR);
  const activeCurrency = selectedDest.currency;

  const handleCountryChange = (code: string) => {
    setCountryCode(code);
    const dest = DESTINATION_COUNTRIES.find((d) => d.code === code);
    if (dest) setCurrency(dest.currency);
  };

  const handleSaveNewAddress = (e: React.FormEvent) => {
    e.preventDefault();
    addAddress({
      ...newAddr,
      country: selectedDest.name,
      countryCode: selectedDest.code,
      isDefault: false,
    });
    setShowNewAddr(false);
  };

  const activeProvider: PaymentProvider =
    countryCode === "IN" ? indiaMethod : intlMethod;

  const finalizeOrder = (status: Order["status"]) => {
    const addr =
      addresses.find((a) => a.id === selectedAddressId) ||
      addresses[0] || {
        id: "addr-tmp",
        label: "Delivery",
        name: currentUserName || "Customer",
        phone: "+91 98450 11223",
        line1: "42 Indiranagar",
        city: "Bengaluru",
        state: "Karnataka",
        pincode: "560038",
        country: selectedDest.name,
        countryCode: selectedDest.code,
        isDefault: true,
      };

    const order: Order = {
      id: `ord-${Date.now()}`,
      orderNumber: `BVD-2026-${Math.floor(1100 + Math.random() * 8800)}`,
      customerName: addr.name,
      customerEmail: currentUserEmail || "customer@bookvault.in",
      status,
      currency: activeCurrency,
      exchangeRate: CURRENCIES[activeCurrency].rateFromINR,
      subtotalINR,
      discountINR,
      shippingINR: baseShippingINR,
      taxINR,
      totalINR,
      totalInCurrency: convertFromINR(totalINR, activeCurrency),
      provider: activeProvider,
      providerPaymentId:
        activeProvider === "RAZORPAY"
          ? `pay_RZP${Math.floor(1000000 + Math.random() * 9000000)}`
          : activeProvider === "STRIPE"
            ? `pi_3QkStripe${Math.floor(10000 + Math.random() * 90000)}`
            : `COD-${Date.now()}`,
      shippingAddress: addr,
      items: lines.map(({ book, quantity }) => ({
        bookId: book.id,
        title: book.title,
        author: book.author,
        isbn13: book.isbn13,
        format: book.format,
        priceINR: book.price,
        quantity,
      })),
      createdAt: "2026-12-19",
    };

    placeOrder(order);
    setPaymentModalOpen(false);
    setCompletedOrder(order);
  };

  // Order Confirmation & Invoice View
  if (completedOrder) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="rounded-2xl border border-stone-border bg-paper p-6 sm:p-10 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-border pb-6">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-10 w-10 text-forest shrink-0" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-forest">
                  Payment Verified &amp; Order Placed
                </p>
                <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink">
                  Thank you, {completedOrder.customerName}!
                </h1>
                <p className="text-sm text-ink-muted mt-1">
                  Order <strong className="font-mono text-ink">{completedOrder.orderNumber}</strong>{" "}
                  via <strong>{completedOrder.provider}</strong> ({completedOrder.currency})
                </p>
              </div>
            </div>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-xl border border-stone-border bg-cream px-4 py-2 text-xs font-bold text-ink hover:bg-sand cursor-pointer"
            >
              <Printer className="h-4 w-4" />
              Print {completedOrder.currency === "INR" ? "GST" : "Export"} Invoice
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
            <div className="rounded-xl bg-cream p-4 border border-stone-border">
              <p className="font-bold text-ink mb-1">Shipping Destination</p>
              <p className="text-ink-muted">
                {completedOrder.shippingAddress.line1}, {completedOrder.shippingAddress.city},{" "}
                {completedOrder.shippingAddress.state} — {completedOrder.shippingAddress.pincode}
              </p>
              <p className="font-semibold text-ink mt-1">{completedOrder.shippingAddress.country}</p>
            </div>
            <div className="rounded-xl bg-cream p-4 border border-stone-border">
              <p className="font-bold text-ink mb-1">Transaction Audit</p>
              <p className="font-mono text-xs text-ink-muted">
                Ref: {completedOrder.providerPaymentId}
              </p>
              <p className="text-ink-muted mt-1">
                Total Charged:{" "}
                <strong className="text-ink">
                  {formatPrice(completedOrder.totalINR, completedOrder.currency)}
                </strong>{" "}
                {completedOrder.currency !== "INR" && `(${formatINR(completedOrder.totalINR)})`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/dashboard?tab=orders"
              className="rounded-xl bg-ink px-5 py-3 text-sm font-bold text-white hover:bg-terracotta"
            >
              View in Past Orders
            </Link>
            <Link
              href="/browse"
              className="rounded-xl border border-stone-border px-5 py-3 text-sm font-bold text-ink hover:bg-sand"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Require Login Notice if Guest
  if (role === "GUEST") {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-stone-border bg-paper p-8 shadow-sm space-y-4">
          <Lock className="mx-auto h-10 w-10 text-terracotta" />
          <h1 className="font-serif text-2xl font-bold text-ink">Sign In Required for Checkout</h1>
          <p className="text-sm text-ink-muted">
            Per Phase 2 &amp; 5 security rules, guests can manage a cart but must authenticate before
            placing an order. Switch preview role to <strong>USER</strong> or visit Login.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              onClick={() => setRole("USER")}
              className="rounded-xl bg-terracotta px-5 py-2.5 text-sm font-bold text-white hover:bg-terracotta-dark cursor-pointer"
            >
              Switch to Demo Customer (USER)
            </button>
            <Link
              href="/login"
              className="rounded-xl border border-stone-border px-5 py-2.5 text-sm font-bold text-ink hover:bg-sand"
            >
              Open Login Page
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="mb-8 border-b border-stone-border pb-4">
        <p className="text-xs font-bold uppercase tracking-widest text-terracotta">
          Phase 5 &amp; 5A Multi-Currency Checkout
        </p>
        <h1 className="font-serif text-3xl font-bold text-ink mt-1">Secure Checkout</h1>
      </div>

      {lines.length === 0 ? (
        <div className="rounded-2xl border border-stone-border bg-paper p-12 text-center">
          <p className="font-serif text-xl font-bold text-ink">No items in your cart</p>
          <Link
            href="/browse"
            className="mt-4 inline-block rounded-xl bg-ink px-6 py-3 text-sm font-bold text-white"
          >
            Browse Books
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Checkout Steps */}
          <div className="lg:col-span-8 space-y-6">
            {/* Step 1: Country & Currency Router */}
            <div className="rounded-2xl border border-stone-border bg-paper p-5 sm:p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-lg font-bold text-ink flex items-center gap-2">
                  <Globe className="h-5 w-5 text-terracotta" />
                  1. Delivery Country &amp; Currency
                </h2>
                <span className="rounded-full bg-forest-light px-3 py-1 text-[11px] font-bold text-forest">
                  Router: {selectedDest.provider}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {DESTINATION_COUNTRIES.map((d) => (
                  <button
                    key={d.code}
                    type="button"
                    onClick={() => handleCountryChange(d.code)}
                    className={`rounded-xl border p-3 text-left text-xs transition-all cursor-pointer ${
                      countryCode === d.code
                        ? "border-terracotta bg-terracotta/5 ring-1 ring-terracotta"
                        : "border-stone-border bg-cream/50 hover:border-ink"
                    }`}
                  >
                    <span className="block font-bold text-ink">{d.name}</span>
                    <span className="block text-[11px] text-ink-muted mt-0.5">
                      {d.currency} • {d.provider}
                    </span>
                  </button>
                ))}
              </div>

              <div className="rounded-xl bg-cream border border-stone-border p-3 text-xs text-ink-muted flex items-center gap-2">
                <Truck className="h-4 w-4 text-terracotta shrink-0" />
                <span>
                  Zone: <strong className="text-ink">{selectedDest.zone}</strong> • Estimated
                  delivery: <strong className="text-ink">{selectedDest.eta}</strong>
                  {countryCode !== "IN" && " • Customs duties (if applicable) are borne by recipient."}
                </span>
              </div>
            </div>

            {/* Step 2: Shipping Address */}
            <div className="rounded-2xl border border-stone-border bg-paper p-5 sm:p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-lg font-bold text-ink">2. Shipping Address</h2>
                <button
                  type="button"
                  onClick={() => setShowNewAddr((v) => !v)}
                  className="text-xs font-bold text-terracotta hover:underline cursor-pointer"
                >
                  {showNewAddr ? "Cancel" : "+ Add New Address"}
                </button>
              </div>

              {showNewAddr && (
                <form
                  onSubmit={handleSaveNewAddress}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl bg-cream border border-stone-border p-4"
                >
                  <input
                    required
                    placeholder="Full Name"
                    value={newAddr.name}
                    onChange={(e) => setNewAddr({ ...newAddr, name: e.target.value })}
                    className="rounded-lg border border-stone-border bg-paper px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="Phone with Country Code"
                    value={newAddr.phone}
                    onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
                    className="rounded-lg border border-stone-border bg-paper px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="Address Line 1"
                    value={newAddr.line1}
                    onChange={(e) => setNewAddr({ ...newAddr, line1: e.target.value })}
                    className="sm:col-span-2 rounded-lg border border-stone-border bg-paper px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="City"
                    value={newAddr.city}
                    onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                    className="rounded-lg border border-stone-border bg-paper px-3 py-2 text-sm"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      required
                      placeholder="State / Province"
                      value={newAddr.state}
                      onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
                      className="rounded-lg border border-stone-border bg-paper px-3 py-2 text-sm"
                    />
                    <input
                      required
                      placeholder={countryCode === "IN" ? "PIN Code" : "Postal Code"}
                      value={newAddr.pincode}
                      onChange={(e) => setNewAddr({ ...newAddr, pincode: e.target.value })}
                      className="rounded-lg border border-stone-border bg-paper px-3 py-2 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="sm:col-span-2 rounded-xl bg-ink py-2.5 text-sm font-bold text-white hover:bg-terracotta cursor-pointer"
                  >
                    Save Address
                  </button>
                </form>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {addresses.map((addr) => (
                  <label
                    key={addr.id}
                    className={`flex items-start gap-3 rounded-xl border p-4 cursor-pointer transition-all ${
                      selectedAddressId === addr.id
                        ? "border-terracotta bg-terracotta/5 ring-1 ring-terracotta"
                        : "border-stone-border hover:border-ink"
                    }`}
                  >
                    <input
                      type="radio"
                      name="shippingAddr"
                      checked={selectedAddressId === addr.id}
                      onChange={() => setSelectedAddressId(addr.id)}
                      className="mt-1 accent-terracotta"
                    />
                    <div className="text-xs space-y-0.5">
                      <p className="font-bold text-ink">
                        {addr.label}{" "}
                        {addr.isDefault && (
                          <span className="ml-1 rounded bg-sand px-1.5 py-0.5 text-[10px]">
                            Default
                          </span>
                        )}
                      </p>
                      <p className="font-semibold text-ink">{addr.name}</p>
                      <p className="text-ink-muted">
                        {addr.line1}, {addr.city}, {addr.state} — {addr.pincode}
                      </p>
                      <p className="text-ink-muted">
                        {addr.country} • {addr.phone}
                      </p>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Step 3: Payment Provider Selection */}
            <div className="rounded-2xl border border-stone-border bg-paper p-5 sm:p-6 shadow-xs space-y-4">
              <h2 className="font-serif text-lg font-bold text-ink flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-terracotta" />
                3. Payment Gateway ({countryCode === "IN" ? "India — INR" : "International"})
              </h2>

              {countryCode === "IN" ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label
                    className={`flex items-start gap-3 rounded-xl border p-4 cursor-pointer ${
                      indiaMethod === "RAZORPAY"
                        ? "border-terracotta bg-terracotta/5 ring-1 ring-terracotta"
                        : "border-stone-border"
                    }`}
                  >
                    <input
                      type="radio"
                      checked={indiaMethod === "RAZORPAY"}
                      onChange={() => setIndiaMethod("RAZORPAY")}
                      className="mt-1 accent-terracotta"
                    />
                    <div className="text-xs">
                      <p className="font-bold text-ink flex items-center gap-1.5">
                        <Smartphone className="h-4 w-4 text-terracotta" />
                        Razorpay (UPI, Cards, Netbanking)
                      </p>
                      <p className="text-ink-muted mt-1">
                        GPay, PhonePe, Paytm UPI, RuPay/Visa/Mastercard, EMI &amp; Wallets.
                      </p>
                    </div>
                  </label>
                  <label
                    className={`flex items-start gap-3 rounded-xl border p-4 cursor-pointer ${
                      indiaMethod === "COD"
                        ? "border-terracotta bg-terracotta/5 ring-1 ring-terracotta"
                        : "border-stone-border"
                    }`}
                  >
                    <input
                      type="radio"
                      checked={indiaMethod === "COD"}
                      onChange={() => setIndiaMethod("COD")}
                      className="mt-1 accent-terracotta"
                    />
                    <div className="text-xs">
                      <p className="font-bold text-ink">Cash on Delivery (India)</p>
                      <p className="text-ink-muted mt-1">
                        Pay via cash or UPI QR at your doorstep (available for physical books).
                      </p>
                    </div>
                  </label>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label
                    className={`flex items-start gap-3 rounded-xl border p-4 cursor-pointer ${
                      intlMethod === "STRIPE"
                        ? "border-terracotta bg-terracotta/5 ring-1 ring-terracotta"
                        : "border-stone-border"
                    }`}
                  >
                    <input
                      type="radio"
                      checked={intlMethod === "STRIPE"}
                      onChange={() => setIntlMethod("STRIPE")}
                      className="mt-1 accent-terracotta"
                    />
                    <div className="text-xs">
                      <p className="font-bold text-ink">
                        Stripe Checkout ({activeCurrency}) — 3-D Secure
                      </p>
                      <p className="text-ink-muted mt-1">
                        International Visa, Mastercard, Amex, Apple Pay &amp; Google Pay.
                      </p>
                    </div>
                  </label>
                  <label
                    className={`flex items-start gap-3 rounded-xl border p-4 cursor-pointer ${
                      intlMethod === "PAYPAL"
                        ? "border-terracotta bg-terracotta/5 ring-1 ring-terracotta"
                        : "border-stone-border"
                    }`}
                  >
                    <input
                      type="radio"
                      checked={intlMethod === "PAYPAL"}
                      onChange={() => setIntlMethod("PAYPAL")}
                      className="mt-1 accent-terracotta"
                    />
                    <div className="text-xs">
                      <p className="font-bold text-ink">PayPal International (Fallback)</p>
                      <p className="text-ink-muted mt-1">
                        Pay via PayPal balance or linked international cards.
                      </p>
                    </div>
                  </label>
                </div>
              )}

              {paymentFailureMsg && (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-red-300 bg-red-50 p-3 text-xs text-red-800">
                  <span className="flex items-center gap-2 font-medium">
                    <XCircle className="h-4 w-4 shrink-0" />
                    {paymentFailureMsg}
                  </span>
                  <button
                    onClick={() => setPaymentFailureMsg(null)}
                    className="font-bold underline cursor-pointer"
                  >
                    Dismiss
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right Order Summary */}
          <div className="lg:col-span-4 rounded-2xl border border-stone-border bg-paper p-6 shadow-xs space-y-4 sticky top-28">
            <h2 className="font-serif text-xl font-bold text-ink border-b border-stone-border pb-3">
              Order Review
            </h2>

            <div className="space-y-3 max-h-64 overflow-y-auto pr-1 scrollbar-thin">
              {lines.map(({ book, quantity }) => (
                <div key={book.id} className="flex items-center gap-3 text-xs">
                  <BookCover book={book} size="xs" />
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-ink truncate">{book.title}</p>
                    <p className="text-ink-muted">
                      Qty: {quantity} • {book.format}
                    </p>
                  </div>
                  <span className="font-bold text-ink shrink-0">
                    {formatPrice(book.price * quantity, activeCurrency)}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-stone-border pt-3 space-y-2 text-sm">
              <div className="flex justify-between text-ink-muted">
                <span>Subtotal</span>
                <span className="font-semibold text-ink">
                  {formatPrice(subtotalINR, activeCurrency)}
                </span>
              </div>
              {discountINR > 0 && (
                <div className="flex justify-between text-forest font-semibold">
                  <span>Bulk Discount</span>
                  <span>-{formatPrice(discountINR, activeCurrency)}</span>
                </div>
              )}
              <div className="flex justify-between text-ink-muted">
                <span>Shipping ({selectedDest.zone})</span>
                <span className="font-semibold text-ink">
                  {baseShippingINR === 0
                    ? "FREE"
                    : formatPrice(baseShippingINR, activeCurrency)}
                </span>
              </div>
              <div className="flex justify-between text-ink-muted">
                <span>{countryCode === "IN" ? "GST (Printed Books 0%)" : "Export Tax (0%)"}</span>
                <span className="font-semibold text-ink">
                  {formatPrice(taxINR, activeCurrency)}
                </span>
              </div>
            </div>

            <div className="border-t border-stone-border pt-3">
              <div className="flex items-baseline justify-between">
                <span className="font-bold text-ink">Total ({activeCurrency})</span>
                <span className="text-2xl font-bold text-ink">
                  {formatPrice(totalINR, activeCurrency)}
                </span>
              </div>
              {activeCurrency !== "INR" && (
                <p className="text-right text-xs text-ink-muted mt-0.5">
                  INR Base Equivalent: {formatINR(totalINR)}
                </p>
              )}
            </div>

            <button
              onClick={() => {
                if (activeProvider === "COD") {
                  finalizeOrder("PROCESSING");
                } else {
                  setPaymentModalOpen(true);
                }
              }}
              className="w-full rounded-xl bg-terracotta py-3.5 text-sm font-bold text-white hover:bg-terracotta-dark transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              <ShieldCheck className="h-4 w-4" />
              {activeProvider === "COD"
                ? "Place COD Order"
                : `Pay ${formatPrice(totalINR, activeCurrency)} via ${activeProvider}`}
            </button>
          </div>
        </div>
      )}

      {/* Simulated Test-Mode Gateway Modal (Razorpay / Stripe) */}
      {paymentModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/60 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-stone-border bg-paper p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-stone-border pb-3">
              <div>
                <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-800">
                  Mockup Test Mode
                </span>
                <h3 className="font-serif text-xl font-bold text-ink mt-1">
                  {activeProvider} Checkout Simulator
                </h3>
              </div>
              <span className="font-mono text-sm font-bold text-ink">
                {formatPrice(totalINR, activeCurrency)}
              </span>
            </div>

            <p className="text-xs text-ink-muted leading-relaxed">
              Simulates HMAC SHA256 signature verification (Razorpay) or Webhook 3-D Secure
              confirmation (Stripe) from Phases 5 &amp; 5A.
            </p>

            <div className="space-y-2.5 pt-1">
              <button
                onClick={() => finalizeOrder("PAID")}
                className="w-full rounded-xl bg-forest py-3 text-sm font-bold text-white hover:opacity-95 cursor-pointer"
              >
                ✓ Simulate Successful Payment ({activeCurrency})
              </button>
              <button
                onClick={() => {
                  setPaymentModalOpen(false);
                  setPaymentFailureMsg(
                    "Card declined / 3-D Secure authentication failed in test mode. Your order remains safe — please retry or choose another method."
                  );
                }}
                className="w-full rounded-xl border border-red-300 bg-red-50 py-2.5 text-sm font-bold text-red-700 hover:bg-red-100 cursor-pointer"
              >
                ✕ Simulate Declined / 3-D Secure Failure
              </button>
              <button
                onClick={() => setPaymentModalOpen(false)}
                className="w-full rounded-xl border border-stone-border py-2 text-xs font-semibold text-ink-muted hover:text-ink cursor-pointer"
              >
                Cancel &amp; Return to Checkout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
