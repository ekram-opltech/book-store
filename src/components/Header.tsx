"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookMarked,
  ChevronDown,
  ChevronRight,
  Globe,
  Heart,
  HelpCircle,
  LayoutDashboard,
  ListChecks,
  LogIn,
  Menu,
  Package,
  Search,
  ShieldCheck,
  ShoppingCart,
  User,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { CATEGORIES } from "@/data/categories";
import { CURRENCIES, formatPrice } from "@/lib/currency";
import { CurrencyCode, UserRole } from "@/types/bookstore";
import { BookCover } from "@/components/BookCover";

export function Header() {
  const router = useRouter();
  const {
    role,
    setRole,
    currentUserName,
    currency,
    setCurrency,
    books,
    cart,
    setIsCartOpen,
    wishlist,
  } = useStore();

  const [query, setQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [activeCatIndex, setActiveCatIndex] = useState(0);
  const [accountOpen, setAccountOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileCatExpanded, setMobileCatExpanded] = useState<string | null>(null);

  const searchRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const suggestions = useMemo(() => {
    const raw = query.trim();
    if (raw.length < 2) return [];
    const normalizedIsbn = raw.replace(/-/g, "").toLowerCase();
    const qLower = raw.toLowerCase();

    return books
      .filter(
        (b) =>
          b.isbn13.toLowerCase() === normalizedIsbn ||
          b.isbn10.toLowerCase() === normalizedIsbn ||
          b.isbn13.toLowerCase().includes(normalizedIsbn) ||
          b.title.toLowerCase().includes(qLower) ||
          b.author.toLowerCase().includes(qLower)
      )
      .slice(0, 5);
  }, [query, books]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) {
      router.push("/browse");
      return;
    }
    setSearchFocused(false);
    setMobileMenuOpen(false);
    router.push(`/browse?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <header className="sticky top-0 z-40 bg-paper border-b border-stone-border shadow-xs">
      {/* Top Utility Bar: Currency, Country, Bulk Notice & Mockup Role Switcher */}
      <div className="bg-ink text-white text-xs">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-1.5">
          <p className="hidden md:flex items-center gap-2 text-slate-200">
            <span className="rounded bg-terracotta px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
              Bulk & Retail
            </span>
            <span>
              Free India shipping over ₹999 • Up to 12% extra institutional discount • Ships worldwide
            </span>
          </p>

          <div className="flex w-full md:w-auto items-center justify-between md:justify-end gap-3">
            {/* Currency Selector (Phase 5A Multi-currency) */}
            <label className="flex items-center gap-1.5 text-slate-200">
              <Globe className="h-3.5 w-3.5 text-amber-gold" />
              <span className="sr-only">Select Currency</span>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="rounded bg-white/10 px-2 py-0.5 text-xs font-medium text-white outline-none hover:bg-white/20 cursor-pointer"
              >
                {Object.values(CURRENCIES).map((c) => (
                  <option key={c.code} value={c.code} className="text-ink bg-white">
                    {c.code} ({c.symbol}) — {c.countryCode}
                  </option>
                ))}
              </select>
            </label>

            {/* Interactive Role Switcher for Full Mockup Testing */}
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] uppercase tracking-wider text-slate-300 hidden sm:inline">
                Preview Role:
              </span>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                aria-label="Preview User Role"
                className="rounded border border-white/20 bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-amber-300 outline-none hover:bg-white/20 cursor-pointer"
              >
                <option value="GUEST" className="text-ink bg-white">
                  GUEST
                </option>
                <option value="USER" className="text-ink bg-white">
                  USER (Customer)
                </option>
                <option value="MANAGER" className="text-ink bg-white">
                  MANAGER (Staff)
                </option>
                <option value="ADMIN" className="text-ink bg-white">
                  ADMIN (Owner)
                </option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Main Header Row */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:py-3.5">
        {/* Mobile Hamburger + Logo */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="lg:hidden rounded-lg border border-stone-border p-2 text-ink hover:bg-sand cursor-pointer"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl bg-ink text-white shadow-xs group-hover:bg-terracotta transition-colors">
              <BookMarked className="h-5 w-5" />
            </div>
            <div>
              <span className="block font-serif text-lg sm:text-xl font-bold tracking-tight text-ink leading-none">
                BookVault
              </span>
              <span className="hidden sm:block text-[10px] font-semibold uppercase tracking-widest text-terracotta mt-0.5">
                India & Global Editions
              </span>
            </div>
          </Link>
        </div>

        {/* Desktop Unified Search Box: Search by ISBN, Title, Author */}
        <div ref={searchRef} className="relative hidden md:block flex-1 max-w-2xl mx-4">
          <form onSubmit={handleSearchSubmit} className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-ink-muted" />
            <input
              type="text"
              value={query}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                setSearchFocused(true);
              }}
              placeholder="Search by ISBN (10 or 13), Title, or Author..."
              className="w-full rounded-xl border border-stone-border bg-cream py-2.5 pl-10 pr-24 text-sm text-ink placeholder:text-ink-muted focus:border-terracotta focus:bg-paper focus:outline-none transition-colors"
            />
            <button
              type="submit"
              className="absolute right-1.5 rounded-lg bg-ink px-4 py-1.5 text-xs font-semibold text-white hover:bg-terracotta transition-colors cursor-pointer"
            >
              Search
            </button>
          </form>

          {/* Debounced Suggestions Dropdown */}
          {searchFocused && query.trim().length >= 2 && (
            <div className="absolute left-0 right-0 top-full mt-1.5 rounded-xl border border-stone-border bg-paper p-2 shadow-xl z-50">
              {suggestions.length === 0 ? (
                <div className="p-3 text-center text-xs text-ink-muted">
                  No direct matches for &ldquo;{query}&rdquo;. Press Enter to browse full catalogue.
                </div>
              ) : (
                <div className="divide-y divide-stone-border/60">
                  {suggestions.map((b) => (
                    <Link
                      key={b.id}
                      href={`/book/${b.slug}`}
                      onClick={() => setSearchFocused(false)}
                      className="flex items-center gap-3 rounded-lg p-2 hover:bg-cream transition-colors"
                    >
                      <BookCover book={b} size="xs" />
                      <div className="flex-1 min-w-0">
                        <p className="font-serif text-sm font-bold text-ink truncate">{b.title}</p>
                        <p className="text-xs text-ink-muted truncate">
                          {b.author} • <span className="font-mono">ISBN {b.isbn13}</span>
                        </p>
                      </div>
                      <span className="text-sm font-bold text-terracotta shrink-0">
                        {formatPrice(b.price, currency)}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
              <div className="mt-1 border-t border-stone-border pt-1.5">
                <Link
                  href={`/browse?q=${encodeURIComponent(query.trim())}`}
                  onClick={() => setSearchFocused(false)}
                  className="block rounded-lg px-3 py-1.5 text-center text-xs font-bold text-terracotta hover:bg-cream"
                >
                  View all search results for &ldquo;{query.trim()}&rdquo; →
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Right Actions: Dashboard, Admin, Wishlist, Account Menu, Cart */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {role !== "GUEST" && (
            <Link
              href="/dashboard"
              className="hidden lg:inline-flex items-center gap-1.5 rounded-lg border border-stone-border bg-cream px-3 py-2 text-xs font-bold text-ink hover:bg-sand transition-colors"
            >
              <LayoutDashboard className="h-4 w-4 text-forest" />
              Dashboard
            </Link>
          )}

          {(role === "ADMIN" || role === "MANAGER") && (
            <Link
              href="/admin"
              className="hidden xl:inline-flex items-center gap-1.5 rounded-lg border border-terracotta/30 bg-terracotta/10 px-3 py-2 text-xs font-bold text-terracotta hover:bg-terracotta hover:text-white transition-colors"
            >
              <ShieldCheck className="h-4 w-4" />
              Admin Panel
            </Link>
          )}

          <Link
            href="/dashboard?tab=wishlist"
            aria-label="My Wishlist"
            className="hidden sm:flex relative items-center justify-center rounded-xl border border-stone-border p-2.5 text-ink hover:bg-sand transition-colors"
          >
            <Heart className="h-4 w-4" />
            {wishlist.length > 0 && role !== "GUEST" && (
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-forest text-[10px] font-bold text-white">
                {wishlist.length}
              </span>
            )}
          </Link>

          {/* Account Menu Dropdown */}
          <div ref={accountRef} className="relative">
            <button
              type="button"
              onClick={() => setAccountOpen((v) => !v)}
              className="flex items-center gap-2 rounded-xl border border-stone-border bg-cream px-2.5 sm:px-3 py-2 text-xs sm:text-sm font-semibold text-ink hover:bg-sand transition-colors cursor-pointer"
            >
              <User className="h-4 w-4 text-terracotta" />
              <span className="hidden sm:inline max-w-[110px] truncate">
                {role === "GUEST" ? "Account" : currentUserName.split(" ")[0]}
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-ink-muted" />
            </button>

            {accountOpen && (
              <div className="absolute right-0 mt-2 w-60 rounded-xl border border-stone-border bg-paper p-2 shadow-xl z-50">
                <div className="border-b border-stone-border px-3 py-2 mb-1">
                  <p className="text-xs font-bold text-ink truncate">{currentUserName}</p>
                  <p className="text-[11px] text-ink-muted">
                    Role: <span className="font-mono font-semibold text-terracotta">{role}</span>
                  </p>
                </div>

                {role === "GUEST" ? (
                  <div className="space-y-1">
                    <Link
                      href="/login"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-ink hover:bg-sand"
                    >
                      <LogIn className="h-4 w-4 text-terracotta" />
                      Login / Register
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-0.5 text-xs">
                    <Link
                      href="/dashboard?tab=overview"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 font-medium text-ink hover:bg-sand"
                    >
                      <LayoutDashboard className="h-4 w-4 text-ink-muted" />
                      Dashboard Overview
                    </Link>
                    <Link
                      href="/dashboard?tab=profile"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 font-medium text-ink hover:bg-sand"
                    >
                      <User className="h-4 w-4 text-ink-muted" />
                      My Profile
                    </Link>
                    <Link
                      href="/dashboard?tab=orders"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 font-medium text-ink hover:bg-sand"
                    >
                      <Package className="h-4 w-4 text-ink-muted" />
                      Past Orders
                    </Link>
                    <Link
                      href="/dashboard?tab=lists"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 font-medium text-ink hover:bg-sand"
                    >
                      <ListChecks className="h-4 w-4 text-ink-muted" />
                      My Lists
                    </Link>
                    <Link
                      href="/dashboard?tab=wishlist"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 font-medium text-ink hover:bg-sand"
                    >
                      <Heart className="h-4 w-4 text-ink-muted" />
                      My Wishlist
                    </Link>
                    <Link
                      href="/dashboard?tab=tickets"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 font-medium text-ink hover:bg-sand"
                    >
                      <HelpCircle className="h-4 w-4 text-ink-muted" />
                      My Tickets (Help Desk)
                    </Link>

                    {(role === "ADMIN" || role === "MANAGER") && (
                      <Link
                        href="/admin"
                        onClick={() => setAccountOpen(false)}
                        className="mt-1 flex items-center gap-2.5 rounded-lg border-t border-stone-border px-3 py-2 font-bold text-terracotta hover:bg-terracotta/10"
                      >
                        <ShieldCheck className="h-4 w-4" />
                        Open Admin Panel
                      </Link>
                    )}

                    <Link
                      href="/login"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 font-medium text-ink-muted hover:bg-sand"
                    >
                      <LogIn className="h-4 w-4" />
                      Auth & Sign Out UI
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Cart Trigger */}
          <button
            onClick={() => setIsCartOpen(true)}
            className="relative flex items-center gap-2 rounded-xl bg-ink px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-terracotta transition-colors cursor-pointer"
          >
            <ShoppingCart className="h-4 w-4" />
            <span className="hidden sm:inline">Cart</span>
            <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-amber-gold px-1 text-[11px] font-bold text-ink">
              {cartCount}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Search Bar (< md) */}
      <div className="md:hidden border-t border-stone-border/70 px-4 py-2 bg-cream">
        <form onSubmit={handleSearchSubmit} className="relative flex items-center">
          <Search className="pointer-events-none absolute left-3 h-4 w-4 text-ink-muted" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by ISBN, Title, or Author..."
            className="w-full rounded-lg border border-stone-border bg-paper py-2 pl-9 pr-16 text-xs text-ink placeholder:text-ink-muted focus:border-terracotta focus:outline-none"
          />
          <button
            type="submit"
            className="absolute right-1 rounded-md bg-ink px-3 py-1 text-[11px] font-semibold text-white"
          >
            Go
          </button>
        </form>
      </div>

      {/* Desktop Navigation + 15-Category Mega Menu */}
      <nav className="hidden lg:block border-t border-stone-border bg-cream/70">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4">
          <div className="flex items-center gap-1">
            {/* All 15 Categories Trigger */}
            <div
              className="relative"
              onMouseEnter={() => setMegaMenuOpen(true)}
              onMouseLeave={() => setMegaMenuOpen(false)}
            >
              <button
                onClick={() => setMegaMenuOpen((v) => !v)}
                className="flex items-center gap-2 border-r border-stone-border pr-5 py-2.5 text-sm font-bold text-ink hover:text-terracotta cursor-pointer"
              >
                <Menu className="h-4 w-4 text-terracotta" />
                All 15 Categories
                <ChevronDown className="h-3.5 w-3.5 text-ink-muted" />
              </button>

              {megaMenuOpen && (
                <div className="absolute left-0 top-full z-50 flex w-[760px] rounded-b-2xl border border-stone-border bg-paper shadow-2xl overflow-hidden">
                  {/* Left column: 15 parent categories */}
                  <div className="w-72 border-r border-stone-border bg-cream/60 py-2 max-h-[460px] overflow-y-auto scrollbar-thin">
                    {CATEGORIES.map((cat, idx) => (
                      <button
                        key={cat.id}
                        onMouseEnter={() => setActiveCatIndex(idx)}
                        onClick={() => {
                          setMegaMenuOpen(false);
                          router.push(`/browse?category=${cat.slug}`);
                        }}
                        className={`flex w-full items-center justify-between px-4 py-2 text-left text-xs font-medium transition-colors cursor-pointer ${
                          activeCatIndex === idx
                            ? "bg-paper font-bold text-terracotta border-l-2 border-terracotta"
                            : "text-ink hover:bg-paper/70"
                        }`}
                      >
                        <span className="truncate">{cat.name}</span>
                        <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-60" />
                      </button>
                    ))}
                  </div>

                  {/* Right column: Active subcategories */}
                  <div className="flex-1 p-6">
                    <div className="flex items-center justify-between border-b border-stone-border pb-3 mb-4">
                      <div>
                        <h3 className="font-serif text-lg font-bold text-ink">
                          {CATEGORIES[activeCatIndex].name}
                        </h3>
                        <p className="text-xs text-ink-muted mt-0.5">
                          {CATEGORIES[activeCatIndex].description}
                        </p>
                      </div>
                      <Link
                        href={`/browse?category=${CATEGORIES[activeCatIndex].slug}`}
                        onClick={() => setMegaMenuOpen(false)}
                        className="shrink-0 rounded-lg bg-ink px-3 py-1.5 text-xs font-semibold text-white hover:bg-terracotta"
                      >
                        View All
                      </Link>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      {CATEGORIES[activeCatIndex].subcategories.map((sub) => (
                        <Link
                          key={sub.id}
                          href={`/browse?category=${CATEGORIES[activeCatIndex].slug}&sub=${sub.slug}`}
                          onClick={() => setMegaMenuOpen(false)}
                          className="rounded-lg border border-transparent px-3 py-2 text-xs font-medium text-ink hover:border-stone-border hover:bg-cream hover:text-terracotta transition-colors"
                        >
                          {sub.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Required Top Navigation Links */}
            <div className="flex items-center gap-6 pl-5 text-sm font-semibold text-ink">
              <Link href="/about-us" className="py-2.5 hover:text-terracotta transition-colors">
                About Us
              </Link>
              <Link href="/browse" className="py-2.5 hover:text-terracotta transition-colors">
                Browse
              </Link>
              <Link
                href="/new-arrivals"
                className="py-2.5 hover:text-terracotta transition-colors"
              >
                New Arrivals
              </Link>
              <Link
                href="/best-sellers"
                className="py-2.5 hover:text-terracotta transition-colors"
              >
                Best Sellers
              </Link>
              <Link href="/contact-us" className="py-2.5 hover:text-terracotta transition-colors">
                Contact Us
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs font-medium text-ink-muted">
            <Link href="/minimums-discounts" className="hover:text-terracotta">
              Minimums & Discounts
            </Link>
            <Link href="/shipping" className="hover:text-terracotta">
              Shipping Zones
            </Link>
          </div>
        </div>
      </nav>

      {/* Mobile Full Slide-Out Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-ink/50 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col bg-paper shadow-2xl">
            <div className="flex items-center justify-between border-b border-stone-border px-4 py-3.5">
              <span className="font-serif text-lg font-bold text-ink">Menu & Categories</span>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1.5 text-ink-muted hover:bg-sand"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-5 scrollbar-thin">
              {/* Primary Nav Links */}
              <div className="space-y-1">
                <p className="px-2 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                  Store Navigation
                </p>
                {[
                  { href: "/", label: "Home" },
                  { href: "/browse", label: "Browse All Books" },
                  { href: "/new-arrivals", label: "New Arrivals" },
                  { href: "/best-sellers", label: "Best Sellers" },
                  { href: "/about-us", label: "About Us" },
                  { href: "/contact-us", label: "Contact Us" },
                ].map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm font-semibold text-ink hover:bg-sand"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>

              {/* Account & Portals */}
              <div className="space-y-1 border-t border-stone-border pt-4">
                <p className="px-2 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                  Account & Portals ({role})
                </p>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-lg px-3 py-2 text-sm font-semibold text-ink hover:bg-sand"
                >
                  User Dashboard (Profile, Orders, Tickets)
                </Link>
                {(role === "ADMIN" || role === "MANAGER") && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm font-bold text-terracotta bg-terracotta/10"
                  >
                    Admin Panel
                  </Link>
                )}
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-lg px-3 py-2 text-sm font-medium text-ink-muted hover:bg-sand"
                >
                  Login / Register Pages
                </Link>
              </div>

              {/* Expandable 15 Categories */}
              <div className="space-y-1 border-t border-stone-border pt-4">
                <p className="px-2 text-[11px] font-bold uppercase tracking-wider text-ink-muted mb-2">
                  All 15 Categories
                </p>
                {CATEGORIES.map((cat) => {
                  const open = mobileCatExpanded === cat.id;
                  return (
                    <div key={cat.id} className="rounded-lg border border-stone-border/60">
                      <button
                        onClick={() => setMobileCatExpanded(open ? null : cat.id)}
                        className="flex w-full items-center justify-between px-3 py-2 text-left text-xs font-semibold text-ink"
                      >
                        <span>{cat.name}</span>
                        <ChevronDown
                          className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`}
                        />
                      </button>
                      {open && (
                        <div className="border-t border-stone-border/60 bg-cream px-3 py-2 space-y-1">
                          <Link
                            href={`/browse?category=${cat.slug}`}
                            onClick={() => setMobileMenuOpen(false)}
                            className="block py-1 text-xs font-bold text-terracotta"
                          >
                            All in {cat.name} →
                          </Link>
                          {cat.subcategories.map((sub) => (
                            <Link
                              key={sub.id}
                              href={`/browse?category=${cat.slug}&sub=${sub.slug}`}
                              onClick={() => setMobileMenuOpen(false)}
                              className="block py-1 text-xs text-ink-muted hover:text-ink"
                            >
                              {sub.name}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
