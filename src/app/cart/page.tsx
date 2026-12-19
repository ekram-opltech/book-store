"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, Truck } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatPrice } from "@/lib/currency";
import { BookCover } from "@/components/BookCover";

export default function CartPage() {
  const { cart, books, currency, updateCartQty, removeFromCart } = useStore();

  const lines = cart
    .map((item) => {
      const book = books.find((b) => b.id === item.bookId);
      return book ? { ...item, book } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const subtotalINR = lines.reduce((sum, l) => sum + l.book.price * l.quantity, 0);
  const hasOnlyDigital = lines.length > 0 && lines.every((l) => l.book.format === "E-book" || l.book.format === "Audiobook");
  const bulkDiscountINR =
    subtotalINR >= 15000
      ? Math.round(subtotalINR * 0.1)
      : subtotalINR >= 5000
        ? Math.round(subtotalINR * 0.05)
        : 0;
  const shippingINR = hasOnlyDigital || subtotalINR >= 999 || lines.length === 0 ? 0 : 79;
  const totalINR = Math.max(0, subtotalINR - bulkDiscountINR + shippingINR);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="mb-8 border-b border-stone-border pb-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-terracotta">Shopping Bag</p>
          <h1 className="font-serif text-3xl font-bold text-ink mt-1">
            Your Cart ({cart.reduce((s, i) => s + i.quantity, 0)} items)
          </h1>
        </div>
        <Link href="/browse" className="text-sm font-bold text-terracotta hover:underline">
          ← Continue Browsing
        </Link>
      </div>

      {lines.length === 0 ? (
        <div className="rounded-2xl border border-stone-border bg-paper p-14 text-center">
          <ShoppingBag className="mx-auto h-14 w-14 text-ink-muted/40 mb-4" />
          <h2 className="font-serif text-2xl font-bold text-ink">Your cart is currently empty</h2>
          <p className="text-sm text-ink-muted mt-2 mb-6">
            Add textbooks, competitive exam guides, or fiction from our 15-category catalogue.
          </p>
          <Link
            href="/browse"
            className="inline-flex items-center gap-2 rounded-xl bg-ink px-6 py-3 text-sm font-bold text-white hover:bg-terracotta"
          >
            Explore Books <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Items List */}
          <div className="lg:col-span-8 space-y-4">
            {lines.map(({ book, quantity }) => (
              <div
                key={book.id}
                className="flex flex-col sm:flex-row gap-4 rounded-2xl border border-stone-border bg-paper p-4 sm:p-5 shadow-xs"
              >
                <Link href={`/book/${book.slug}`} className="shrink-0 mx-auto sm:mx-0">
                  <BookCover book={book} size="sm" />
                </Link>
                <div className="flex-1 flex flex-col justify-between gap-3">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                    <div>
                      <Link
                        href={`/book/${book.slug}`}
                        className="font-serif text-lg font-bold text-ink hover:text-terracotta"
                      >
                        {book.title}
                      </Link>
                      <p className="text-xs text-ink-muted mt-0.5">
                        {book.author} • {book.publisher} • {book.edition}
                      </p>
                      <p className="font-mono text-xs text-ink-muted mt-1">
                        ISBN-13: {book.isbn13} • Format: {book.format}
                      </p>
                    </div>
                    <div className="text-left sm:text-right">
                      <span className="text-lg font-bold text-ink">
                        {formatPrice(book.price * quantity, currency)}
                      </span>
                      <p className="text-xs text-ink-muted">
                        {formatPrice(book.price, currency)} each
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-stone-border pt-3">
                    <div className="flex items-center rounded-xl border border-stone-border bg-cream">
                      <button
                        onClick={() => updateCartQty(book.id, quantity - 1)}
                        className="p-2 text-ink-muted hover:text-ink cursor-pointer"
                        aria-label="Decrease"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="px-4 text-sm font-bold text-ink">{quantity}</span>
                      <button
                        onClick={() => updateCartQty(book.id, quantity + 1)}
                        className="p-2 text-ink-muted hover:text-ink cursor-pointer"
                        aria-label="Increase"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <button
                      onClick={() => removeFromCart(book.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-4 rounded-2xl border border-stone-border bg-paper p-6 shadow-xs space-y-4 sticky top-28">
            <h2 className="font-serif text-xl font-bold text-ink border-b border-stone-border pb-3">
              Order Summary
            </h2>

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between text-ink-muted">
                <span>Subtotal</span>
                <span className="font-semibold text-ink">{formatPrice(subtotalINR, currency)}</span>
              </div>
              {bulkDiscountINR > 0 && (
                <div className="flex justify-between text-forest font-semibold">
                  <span>Bulk Tier Discount</span>
                  <span>-{formatPrice(bulkDiscountINR, currency)}</span>
                </div>
              )}
              <div className="flex justify-between text-ink-muted">
                <span>Estimated India Shipping</span>
                <span className="font-semibold text-ink">
                  {shippingINR === 0 ? "FREE" : formatPrice(shippingINR, currency)}
                </span>
              </div>
            </div>

            <div className="border-t border-stone-border pt-3 flex items-baseline justify-between">
              <span className="text-base font-bold text-ink">Estimated Total</span>
              <span className="text-2xl font-bold text-ink">{formatPrice(totalINR, currency)}</span>
            </div>

            <div className="rounded-xl bg-cream border border-stone-border p-3 text-xs text-ink-muted flex items-start gap-2">
              <Truck className="h-4 w-4 text-terracotta shrink-0 mt-0.5" />
              <span>
                International shipping rates &amp; currency conversion (USD, EUR, GBP, AED) are
                calculated automatically at checkout by destination country.
              </span>
            </div>

            <Link
              href="/checkout"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-terracotta py-3.5 text-sm font-bold text-white hover:bg-terracotta-dark transition-colors"
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
