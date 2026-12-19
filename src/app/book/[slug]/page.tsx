"use client";

import React, { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ChevronRight,
  Globe,
  Heart,
  Package,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { CATEGORIES } from "@/data/categories";
import { formatINR, formatPrice } from "@/lib/currency";
import { BookCover } from "@/components/BookCover";
import { BookCard } from "@/components/BookCard";
import { BookFormat } from "@/types/bookstore";

export default function BookDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const router = useRouter();
  const {
    books,
    currency,
    addToCart,
    wishlist,
    toggleWishlist,
    reviews,
    addReview,
    role,
    currentUserName,
    showToast,
  } = useStore();

  const book = books.find((b) => b.slug === slug) || books[0];
  const category = CATEGORIES.find((c) => c.slug === book.categorySlug);
  const related = books
    .filter((b) => b.id !== book.id && (b.categorySlug === book.categorySlug || b.subject === book.subject))
    .slice(0, 4);

  const [selectedFormat, setSelectedFormat] = useState<BookFormat>(book.format);
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState<"description" | "specs" | "shipping" | "reviews">(
    "description"
  );

  // Review Form state
  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState("");
  const [revComment, setRevComment] = useState("");

  const bookReviews = reviews.filter((r) => r.bookId === book.id);
  const isWishlisted = wishlist.includes(book.id);

  const handleBuyNow = () => {
    addToCart(book.id, qty);
    router.push("/checkout");
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (role === "GUEST") {
      showToast("Please sign in (switch role to USER) to post a review");
      return;
    }
    if (!revTitle.trim() || !revComment.trim()) return;
    addReview({
      bookId: book.id,
      bookTitle: book.title,
      userName: currentUserName,
      rating: revRating,
      title: revTitle.trim(),
      comment: revComment.trim(),
      verifiedPurchase: true,
    });
    setRevTitle("");
    setRevComment("");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      {/* Breadcrumb */}
      <nav className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-ink-muted">
        <Link href="/" className="hover:text-terracotta">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/browse" className="hover:text-terracotta">
          Browse
        </Link>
        {category && (
          <>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link href={`/browse?category=${category.slug}`} className="hover:text-terracotta">
              {category.name}
            </Link>
          </>
        )}
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-ink truncate max-w-[240px]">{book.title}</span>
      </nav>

      {/* Main Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 rounded-2xl border border-stone-border bg-paper p-5 sm:p-8 shadow-xs">
        {/* Left Cover Column */}
        <div className="lg:col-span-4 flex flex-col items-center">
          <BookCover book={book} size="lg" />
          <div className="mt-4 flex flex-wrap justify-center gap-2 text-xs text-ink-muted">
            <span className="rounded-full bg-cream border border-stone-border px-3 py-1 font-mono">
              ISBN-13: {book.isbn13}
            </span>
            <span className="rounded-full bg-cream border border-stone-border px-3 py-1 font-mono">
              ISBN-10: {book.isbn10}
            </span>
          </div>
        </div>

        {/* Center / Right Details Column */}
        <div className="lg:col-span-8 flex flex-col justify-between space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="rounded-full bg-forest-light px-2.5 py-0.5 text-xs font-bold text-forest">
                Condition: {book.condition}
              </span>
              <span className="rounded-full bg-sand px-2.5 py-0.5 text-xs font-semibold text-ink">
                {book.subject}
              </span>
              {book.isNewArrival && (
                <span className="rounded-full bg-terracotta/10 px-2.5 py-0.5 text-xs font-bold text-terracotta">
                  New Arrival
                </span>
              )}
              {book.isBestSeller && (
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                  Best Seller
                </span>
              )}
            </div>

            <h1 className="font-serif text-2xl sm:text-4xl font-bold text-ink leading-tight">
              {book.title}
            </h1>
            <p className="mt-2 text-base text-ink-muted">
              By <span className="font-bold text-ink">{book.author}</span> • Published by{" "}
              <span className="font-semibold text-ink">{book.publisher}</span>
            </p>

            {/* Rating */}
            <div className="mt-3 flex items-center gap-3">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`h-4 w-4 ${
                      s <= Math.round(book.avgRating)
                        ? "fill-amber-gold text-amber-gold"
                        : "text-stone-300"
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm font-bold text-ink">{book.avgRating.toFixed(1)}</span>
              <span className="text-xs text-ink-muted">
                ({book.ratingCount} ratings • {book.salesCount}+ sold)
              </span>
            </div>

            {/* Pricing Block */}
            <div className="mt-5 rounded-xl bg-cream border border-stone-border p-4 sm:p-5">
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="text-3xl font-bold text-ink">
                  {formatPrice(book.price, currency)}
                </span>
                <span className="text-base text-ink-muted line-through">
                  {formatPrice(book.mrp, currency)}
                </span>
                <span className="rounded-md bg-terracotta px-2 py-0.5 text-xs font-bold text-white">
                  Save {book.discountPercent}%
                </span>
              </div>
              {currency !== "INR" && (
                <p className="mt-1 text-xs text-ink-muted">
                  Base store price: <strong className="text-ink">{formatINR(book.price)}</strong>{" "}
                  (Converted daily via Phase 5A multi-currency rate)
                </p>
              )}
              <p className="mt-2 text-xs font-semibold text-forest flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4" />
                In Stock ({book.stock} units ready to dispatch) • Inclusive of all applicable Indian
                taxes
              </p>
            </div>

            {/* Format Selector */}
            <div className="mt-5">
              <p className="text-xs font-bold uppercase tracking-wider text-ink-muted mb-2">
                Select Format
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {(["Paperback", "Hardcover", "E-book", "Audiobook"] as BookFormat[]).map((fmt) => (
                  <button
                    key={fmt}
                    onClick={() => setSelectedFormat(fmt)}
                    className={`rounded-xl border px-3 py-2.5 text-left text-xs transition-all cursor-pointer ${
                      selectedFormat === fmt
                        ? "border-terracotta bg-terracotta/5 font-bold text-terracotta ring-1 ring-terracotta"
                        : "border-stone-border bg-paper text-ink hover:border-ink"
                    }`}
                  >
                    <span className="block">{fmt}</span>
                    <span className="text-[11px] opacity-75">
                      {fmt === book.format ? formatPrice(book.price, currency) : "Available"}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="flex items-center rounded-xl border border-stone-border bg-cream">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="px-3.5 py-3 text-sm font-bold text-ink hover:text-terracotta cursor-pointer"
                >
                  −
                </button>
                <span className="px-3 text-sm font-bold text-ink">{qty}</span>
                <button
                  onClick={() => setQty((q) => Math.min(20, q + 1))}
                  className="px-3.5 py-3 text-sm font-bold text-ink hover:text-terracotta cursor-pointer"
                >
                  +
                </button>
              </div>

              <button
                onClick={() => addToCart(book.id, qty)}
                className="flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 rounded-xl bg-ink px-6 py-3.5 text-sm font-bold text-white hover:bg-terracotta transition-colors cursor-pointer"
              >
                <ShoppingCart className="h-4 w-4" />
                Add to Cart
              </button>

              <button
                onClick={handleBuyNow}
                className="flex-1 min-w-[140px] inline-flex items-center justify-center rounded-xl bg-terracotta px-6 py-3.5 text-sm font-bold text-white hover:bg-terracotta-dark transition-colors cursor-pointer"
              >
                Buy Now
              </button>

              <button
                onClick={() => toggleWishlist(book.id)}
                aria-label="Wishlist"
                className={`rounded-xl border p-3.5 transition-colors cursor-pointer ${
                  isWishlisted
                    ? "border-terracotta bg-terracotta/10 text-terracotta"
                    : "border-stone-border text-ink hover:border-terracotta"
                }`}
              >
                <Heart className={`h-5 w-5 ${isWishlisted ? "fill-current" : ""}`} />
              </button>
            </div>
          </div>

          {/* Quick Trust Metadata Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-stone-border pt-4 text-xs text-ink-muted">
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-terracotta shrink-0" />
              <span>Dispatches in 24h (Free India ₹999+)</span>
            </div>
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-forest shrink-0" />
              <span>Ships to UK, US, EU, UAE &amp; Worldwide</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-ink shrink-0" />
              <span>Razorpay &amp; Stripe Verified Checkout</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs: Description, Specifications, Shipping & Customs, Customer Reviews */}
      <div className="mt-8 rounded-2xl border border-stone-border bg-paper p-5 sm:p-8 shadow-xs">
        <div className="flex flex-wrap gap-2 border-b border-stone-border pb-3 mb-6">
          {[
            { id: "description", label: "About This Book" },
            { id: "specs", label: "Bibliographic Details (ISBN & Edition)" },
            { id: "shipping", label: "Shipping & International Customs" },
            { id: "reviews", label: `Customer Reviews (${bookReviews.length})` },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as typeof activeTab)}
              className={`rounded-lg px-4 py-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                activeTab === t.id
                  ? "bg-ink text-white"
                  : "bg-cream text-ink-muted hover:text-ink"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {activeTab === "description" && (
          <div className="max-w-3xl space-y-4 text-sm sm:text-base text-ink leading-relaxed">
            <p>{book.description}</p>
            <div className="rounded-xl bg-cream border border-stone-border p-4 text-xs sm:text-sm">
              <strong className="text-ink">Institutional &amp; Bulk Orders:</strong> Ordering 10+ or
              25+ copies of <em>{book.title}</em>? Visit{" "}
              <Link href="/minimums-discounts" className="font-bold text-terracotta underline">
                Minimums &amp; Discounts
              </Link>{" "}
              for instant tier savings and GST invoicing.
            </div>
          </div>
        )}

        {activeTab === "specs" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            {[
              ["Title", book.title],
              ["Author(s)", book.author],
              ["Publisher", book.publisher],
              ["Edition", book.edition],
              ["ISBN-13", book.isbn13],
              ["ISBN-10", book.isbn10],
              ["Format", selectedFormat],
              ["Language", book.language],
              ["Pages", book.pages > 0 ? `${book.pages} pages` : "Digital Audio"],
              ["Published Year", String(book.publishedYear)],
              ["Subject", book.subject],
              ["Country of Origin", book.countryOfOrigin],
              ["Condition", book.condition],
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl border border-stone-border bg-cream/60 p-3.5">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                  {label}
                </span>
                <span className="mt-1 block font-semibold text-ink font-mono text-xs sm:text-sm">
                  {value}
                </span>
              </div>
            ))}
          </div>
        )}

        {activeTab === "shipping" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
            <div className="rounded-xl border border-stone-border bg-cream p-5 space-y-2">
              <h3 className="font-serif text-lg font-bold text-ink flex items-center gap-2">
                <Package className="h-5 w-5 text-terracotta" />
                Domestic India Delivery
              </h3>
              <p className="text-ink-muted">
                Delivered in 2–5 business days across all 28,000+ Indian pin codes via BlueDart &amp;
                Delhivery. Free shipping on orders ₹999+.
              </p>
            </div>
            <div className="rounded-xl border border-stone-border bg-cream p-5 space-y-2">
              <h3 className="font-serif text-lg font-bold text-ink flex items-center gap-2">
                <Globe className="h-5 w-5 text-forest" />
                International Export &amp; Customs
              </h3>
              <p className="text-ink-muted">
                Ships worldwide (Zone 1: US, UK, UAE, EU, Singapore in 5–8 days via DHL Express).
                Export invoices are zero-rated for Indian GST; local customs duties, if levied, are
                payable by the recipient.
              </p>
            </div>
          </div>
        )}

        {activeTab === "reviews" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-4">
              {bookReviews.length === 0 ? (
                <p className="text-sm text-ink-muted">
                  No written reviews yet for this title. Be the first verified reader to share feedback!
                </p>
              ) : (
                bookReviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-xl border border-stone-border bg-cream/50 p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-ink">{rev.userName}</span>
                        {rev.verifiedPurchase && (
                          <span className="rounded bg-forest-light px-2 py-0.5 text-[10px] font-bold text-forest">
                            Verified Purchase
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-ink-muted">{rev.createdAt}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`h-3.5 w-3.5 ${
                            s <= rev.rating ? "fill-amber-gold text-amber-gold" : "text-stone-300"
                          }`}
                        />
                      ))}
                      <span className="ml-2 text-sm font-bold text-ink">{rev.title}</span>
                    </div>
                    <p className="text-sm text-ink-muted">{rev.comment}</p>
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={handleReviewSubmit}
              className="lg:col-span-5 rounded-xl border border-stone-border bg-cream p-5 space-y-3 h-fit"
            >
              <h3 className="font-serif text-lg font-bold text-ink">Write a Customer Review</h3>
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Rating</label>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((r) => (
                    <button
                      type="button"
                      key={r}
                      onClick={() => setRevRating(r)}
                      className="cursor-pointer"
                    >
                      <Star
                        className={`h-5 w-5 ${
                          r <= revRating ? "fill-amber-gold text-amber-gold" : "text-stone-300"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Headline</label>
                <input
                  type="text"
                  value={revTitle}
                  onChange={(e) => setRevTitle(e.target.value)}
                  placeholder="Print quality, edition accuracy..."
                  required
                  className="w-full rounded-lg border border-stone-border bg-paper px-3 py-2 text-sm outline-none focus:border-terracotta"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Review</label>
                <textarea
                  rows={3}
                  value={revComment}
                  onChange={(e) => setRevComment(e.target.value)}
                  placeholder="Share how this book helped your studies or reading..."
                  required
                  className="w-full rounded-lg border border-stone-border bg-paper px-3 py-2 text-sm outline-none focus:border-terracotta"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-ink py-2.5 text-sm font-bold text-white hover:bg-terracotta cursor-pointer"
              >
                Publish Review
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Related Books */}
      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="font-serif text-2xl font-bold text-ink mb-5">Related Editions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((b) => (
              <BookCard key={b.id} book={b} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
