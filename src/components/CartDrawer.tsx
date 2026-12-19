"use client";

import React from "react";
import Link from "next/link";
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight, Truck } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatPrice } from "@/lib/currency";
import { BookCover } from "@/components/BookCover";

export function CartDrawer() {
  const {
    isCartOpen,
    setIsCartOpen,
    cart,
    books,
    currency,
    updateCartQty,
    removeFromCart,
  } = useStore();

  if (!isCartOpen) return null;

  const cartLines = cart
    .map((item) => {
      const book = books.find((b) => b.id === item.bookId);
      return book ? { ...item, book } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const subtotalINR = cartLines.reduce((sum, line) => sum + line.book.price * line.quantity, 0);
  const freeShippingThresholdINR = 999;
  const remainingForFreeShipping = Math.max(0, freeShippingThresholdINR - subtotalINR);
  const bulkDiscountINR = subtotalINR >= 5000 ? Math.round(subtotalINR * 0.05) : 0;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-ink/50 backdrop-blur-xs transition-opacity"
        onClick={() => setIsCartOpen(false)}
      />

      {/* Panel */}
      <div className="relative z-10 flex h-full w-full max-w-md flex-col bg-paper shadow-2xl">
        <div className="flex items-center justify-between border-b border-stone-border px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-terracotta" />
            <h2 className="font-serif text-lg font-bold text-ink">
              Your Cart ({cart.reduce((s, i) => s + i.quantity, 0)})
            </h2>
          </div>
          <button
            onClick={() => setIsCartOpen(false)}
            aria-label="Close cart"
            className="rounded-lg p-1.5 text-ink-muted hover:bg-sand hover:text-ink cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free shipping / Bulk discount bar */}
        <div className="bg-cream border-b border-stone-border px-5 py-3 text-xs">
          {remainingForFreeShipping > 0 ? (
            <p className="flex items-center gap-2 text-ink">
              <Truck className="h-4 w-4 text-terracotta shrink-0" />
              <span>
                Add{" "}
                <strong className="text-terracotta">
                  {formatPrice(remainingForFreeShipping, currency)}
                </strong>{" "}
                more for <strong>Free India Shipping</strong> (Digital items always ship free).
              </span>
            </p>
          ) : (
            <p className="flex items-center gap-2 font-medium text-forest">
              <Truck className="h-4 w-4 shrink-0" />
              <span>Unlocked Free India Shipping! Spend {formatPrice(5000, currency)}+ for 5% bulk off.</span>
            </p>
          )}
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 scrollbar-thin">
          {cartLines.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <ShoppingBag className="h-12 w-12 text-ink-muted/40 mb-3" />
              <p className="font-serif text-lg font-semibold text-ink">Your cart is empty</p>
              <p className="text-sm text-ink-muted mt-1 mb-5">
                Explore 15 academic & literary categories to add books.
              </p>
              <Link
                href="/browse"
                onClick={() => setIsCartOpen(false)}
                className="rounded-lg bg-ink px-5 py-2.5 text-sm font-semibold text-white hover:bg-terracotta transition-colors"
              >
                Browse Catalogue
              </Link>
            </div>
          ) : (
            cartLines.map(({ book, quantity }) => (
              <div
                key={book.id}
                className="flex gap-3.5 rounded-xl border border-stone-border p-3 bg-cream/40"
              >
                <Link
                  href={`/book/${book.slug}`}
                  onClick={() => setIsCartOpen(false)}
                  className="shrink-0"
                >
                  <BookCover book={book} size="sm" />
                </Link>
                <div className="flex flex-1 flex-col justify-between min-w-0">
                  <div>
                    <Link
                      href={`/book/${book.slug}`}
                      onClick={() => setIsCartOpen(false)}
                      className="font-serif text-sm font-bold text-ink hover:text-terracotta line-clamp-1"
                    >
                      {book.title}
                    </Link>
                    <p className="text-xs text-ink-muted truncate">
                      {book.author} • {book.format}
                    </p>
                    <p className="font-mono text-[11px] text-ink-muted mt-0.5">
                      ISBN: {book.isbn13}
                    </p>
                  </div>

                  <div className="mt-2 flex items-center justify-between gap-2">
                    <div className="flex items-center rounded-lg border border-stone-border bg-paper">
                      <button
                        onClick={() => updateCartQty(book.id, quantity - 1)}
                        className="p-1.5 text-ink-muted hover:text-ink cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="px-2.5 text-xs font-semibold text-ink">{quantity}</span>
                      <button
                        onClick={() => updateCartQty(book.id, quantity + 1)}
                        className="p-1.5 text-ink-muted hover:text-ink cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-ink">
                        {formatPrice(book.price * quantity, currency)}
                      </span>
                      <button
                        onClick={() => removeFromCart(book.id)}
                        className="text-ink-muted hover:text-red-600 p-1 cursor-pointer"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Totals */}
        {cartLines.length > 0 && (
          <div className="border-t border-stone-border bg-cream p-5 space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-ink-muted">
                <span>Subtotal</span>
                <span className="font-semibold text-ink">{formatPrice(subtotalINR, currency)}</span>
              </div>
              {bulkDiscountINR > 0 && (
                <div className="flex justify-between text-forest font-medium">
                  <span>Bulk Tier Discount (5%)</span>
                  <span>-{formatPrice(bulkDiscountINR, currency)}</span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <Link
                href="/cart"
                onClick={() => setIsCartOpen(false)}
                className="flex items-center justify-center rounded-lg border border-ink px-4 py-2.5 text-sm font-semibold text-ink hover:bg-sand transition-colors"
              >
                View Cart
              </Link>
              <Link
                href="/checkout"
                onClick={() => setIsCartOpen(false)}
                className="flex items-center justify-center gap-1.5 rounded-lg bg-terracotta px-4 py-2.5 text-sm font-semibold text-white hover:bg-terracotta-dark transition-colors"
              >
                Checkout
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
