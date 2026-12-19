"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Heart, ListPlus, ShoppingCart, Star, Check } from "lucide-react";
import { Book } from "@/types/bookstore";
import { useStore } from "@/context/StoreContext";
import { formatPrice } from "@/lib/currency";
import { BookCover } from "@/components/BookCover";

interface BookCardProps {
  book: Book;
  viewMode?: "grid" | "list";
}

export function BookCard({ book, viewMode = "grid" }: BookCardProps) {
  const { currency, addToCart, wishlist, toggleWishlist, lists, addBookToList, role, showToast } =
    useStore();
  const [listMenuOpen, setListMenuOpen] = useState(false);
  const isWishlisted = wishlist.includes(book.id);

  const handleAddList = (listId: string) => {
    if (role === "GUEST") {
      showToast("Sign in (or switch role to USER) to save to My Lists");
      setListMenuOpen(false);
      return;
    }
    addBookToList(listId, book.id);
    setListMenuOpen(false);
  };

  if (viewMode === "list") {
    return (
      <div className="group flex flex-col sm:flex-row gap-4 rounded-xl border border-stone-border bg-paper p-4 shadow-xs hover:shadow-md transition-shadow">
        <Link href={`/book/${book.slug}`} className="w-28 sm:w-36 shrink-0 mx-auto sm:mx-0">
          <BookCover book={book} size="md" className="group-hover:scale-[1.02]" />
        </Link>

        <div className="flex flex-1 flex-col justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted mb-1">
              <span className="rounded-full bg-sand px-2.5 py-0.5 font-medium text-ink">
                {book.format}
              </span>
              <span className="rounded-full bg-forest-light px-2.5 py-0.5 font-medium text-forest">
                {book.condition}
              </span>
              <span>{book.language}</span>
              <span>•</span>
              <span>Origin: {book.countryOfOrigin}</span>
            </div>

            <Link
              href={`/book/${book.slug}`}
              className="font-serif text-lg font-bold text-ink hover:text-terracotta transition-colors line-clamp-2"
            >
              {book.title}
            </Link>

            <p className="text-sm text-ink-muted mt-0.5">
              by <span className="font-medium text-ink">{book.author}</span>
            </p>

            <div className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-1.5 text-xs text-ink-muted">
              <div>
                <span className="font-semibold text-ink">Publisher:</span> {book.publisher}
              </div>
              <div>
                <span className="font-semibold text-ink">Edition:</span> {book.edition}
              </div>
              <div className="font-mono">
                <span className="font-sans font-semibold text-ink">ISBN:</span> {book.isbn13}
              </div>
            </div>

            <p className="mt-2 text-sm text-ink-muted line-clamp-2">{book.description}</p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-stone-border">
            <div className="flex items-baseline gap-2.5">
              <span className="text-xl font-bold text-ink">
                {formatPrice(book.price, currency)}
              </span>
              <span className="text-sm text-ink-muted line-through">
                {formatPrice(book.mrp, currency)}
              </span>
              <span className="rounded bg-terracotta/10 px-1.5 py-0.5 text-xs font-bold text-terracotta">
                {book.discountPercent}% OFF
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => toggleWishlist(book.id)}
                aria-label="Toggle Wishlist"
                className={`rounded-lg border p-2 transition-colors ${
                  isWishlisted
                    ? "border-terracotta bg-terracotta/10 text-terracotta"
                    : "border-stone-border text-ink-muted hover:text-terracotta hover:border-terracotta"
                }`}
              >
                <Heart className={`h-4 w-4 ${isWishlisted ? "fill-current" : ""}`} />
              </button>
              <button
                onClick={() => addToCart(book.id)}
                className="inline-flex items-center gap-2 rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white hover:bg-terracotta transition-colors cursor-pointer"
              >
                <ShoppingCart className="h-4 w-4" />
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="group relative flex flex-col rounded-xl border border-stone-border bg-paper p-3.5 shadow-xs hover:shadow-md transition-all">
      {/* Wishlist & List quick buttons */}
      <div className="absolute right-5 top-5 z-20 flex flex-col gap-1.5">
        <button
          onClick={() => toggleWishlist(book.id)}
          aria-label="Add to Wishlist"
          title="Add to Wishlist"
          className={`flex h-8 w-8 items-center justify-center rounded-full border bg-white/95 shadow-sm backdrop-blur-xs transition-colors cursor-pointer ${
            isWishlisted
              ? "border-terracotta text-terracotta"
              : "border-stone-border text-ink-muted hover:text-terracotta"
          }`}
        >
          <Heart className={`h-4 w-4 ${isWishlisted ? "fill-current" : ""}`} />
        </button>
        <div className="relative">
          <button
            onClick={() => setListMenuOpen((v) => !v)}
            aria-label="Add to List"
            title="Save to My Lists"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-stone-border bg-white/95 text-ink-muted shadow-sm backdrop-blur-xs hover:text-ink transition-colors cursor-pointer"
          >
            <ListPlus className="h-4 w-4" />
          </button>
          {listMenuOpen && (
            <div className="absolute right-0 mt-1 w-48 rounded-lg border border-stone-border bg-paper p-2 shadow-xl z-30">
              <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                Save to My Lists
              </p>
              {lists.map((l) => {
                const alreadyIn = l.bookIds.includes(book.id);
                return (
                  <button
                    key={l.id}
                    onClick={() => handleAddList(l.id)}
                    className="flex w-full items-center justify-between rounded px-2 py-1.5 text-left text-xs text-ink hover:bg-sand cursor-pointer"
                  >
                    <span className="truncate">{l.name}</span>
                    {alreadyIn && <Check className="h-3.5 w-3.5 text-forest shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Discount Badge */}
      <div className="absolute left-5 top-5 z-20">
        <span className="rounded-md bg-terracotta px-2 py-0.5 text-[11px] font-bold text-white shadow-xs">
          -{book.discountPercent}%
        </span>
      </div>

      {/* Book Cover */}
      <Link href={`/book/${book.slug}`} className="block mb-3">
        <BookCover book={book} size="md" className="group-hover:-translate-y-0.5" />
      </Link>

      {/* Book Details strictly matching spec: Title, Author, Publisher, ISBN, Edition, Price */}
      <div className="flex flex-1 flex-col justify-between gap-2">
        <div>
          <div className="flex items-center justify-between gap-1 text-[11px] text-ink-muted mb-1">
            <span className="font-medium text-forest bg-forest-light px-1.5 py-0.5 rounded">
              {book.format}
            </span>
            <span className="inline-flex items-center gap-0.5 font-medium text-ink">
              <Star className="h-3 w-3 fill-amber-gold text-amber-gold" />
              {book.avgRating.toFixed(1)}
              <span className="text-ink-muted">({book.ratingCount})</span>
            </span>
          </div>

          <Link
            href={`/book/${book.slug}`}
            className="font-serif text-[15px] font-bold leading-snug text-ink hover:text-terracotta transition-colors line-clamp-2"
          >
            {book.title}
          </Link>

          <p className="mt-1 text-xs font-medium text-ink-muted line-clamp-1">{book.author}</p>

          <div className="mt-2 space-y-0.5 rounded-lg bg-cream p-2 text-[11px] text-ink-muted border border-stone-border/60">
            <div className="flex justify-between gap-2">
              <span className="shrink-0">Publisher:</span>
              <span className="font-medium text-ink truncate">{book.publisher}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="shrink-0">Edition:</span>
              <span className="font-medium text-ink truncate">{book.edition}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="shrink-0">ISBN:</span>
              <span className="font-mono text-ink truncate">{book.isbn13}</span>
            </div>
          </div>
        </div>

        <div className="pt-2 border-t border-stone-border/70">
          <div className="flex items-baseline justify-between gap-2 mb-2.5">
            <div className="flex items-baseline gap-1.5">
              <span className="text-base sm:text-lg font-bold text-ink">
                {formatPrice(book.price, currency)}
              </span>
              <span className="text-xs text-ink-muted line-through">
                {formatPrice(book.mrp, currency)}
              </span>
            </div>
            <span className="text-[10px] font-medium text-forest">
              {book.stock > 0 ? "In Stock" : "Out of Stock"}
            </span>
          </div>

          <button
            onClick={() => addToCart(book.id)}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-ink py-2 px-3 text-xs sm:text-sm font-semibold text-white hover:bg-terracotta transition-colors cursor-pointer"
          >
            <ShoppingCart className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}
