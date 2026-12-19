"use client";

import React, { useState } from "react";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  BookOpen,
  CreditCard,
  FileText,
  FolderTree,
  HelpCircle,
  Lock,
  Package,
  Plus,
  RefreshCw,
  Settings,
  ShieldAlert,
  Star,
  Upload,
  Users,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { CATEGORIES } from "@/data/categories";
import { CURRENCIES, formatINR, formatPrice } from "@/lib/currency";
import { Book, OrderStatus, TicketStatus } from "@/types/bookstore";

type AdminTab =
  | "dashboard"
  | "books"
  | "categories"
  | "orders"
  | "payments"
  | "users"
  | "tickets"
  | "reviews"
  | "settings"
  | "content"
  | "audit";

export default function AdminPanelPage() {
  const {
    role,
    setRole,
    currentUserName,
    books,
    addOrUpdateBook,
    orders,
    updateOrderStatus,
    tickets,
    replyTicket,
    updateTicketStatus,
    reviews,
    deleteReview,
    users,
    updateUserRole,
    toggleUserActive,
    auditLogs,
    showToast,
  } = useStore();

  const [tab, setTab] = useState<AdminTab>("dashboard");
  const [bookSearch, setBookSearch] = useState("");
  const [showAddBookModal, setShowAddBookModal] = useState(false);
  const [showCsvModal, setShowCsvModal] = useState(false);
  const [paymentProviderFilter, setPaymentProviderFilter] = useState("ALL");
  const [paymentCurrencyFilter, setPaymentCurrencyFilter] = useState("ALL");
  const [staffReply, setStaffReply] = useState<Record<string, string>>({});

  // Settings local state (Phase 5A + Phase 7)
  const [minOrderINR, setMinOrderINR] = useState(0);
  const [bulkDiscountPct, setBulkDiscountPct] = useState(12);
  const [razorpayEnabled, setRazorpayEnabled] = useState(true);
  const [stripeEnabled, setStripeEnabled] = useState(true);
  const [codEnabled, setCodEnabled] = useState(true);
  const [contentPageKey, setContentPageKey] = useState("About Us");
  const [contentDraft, setContentDraft] = useState(
    "BookVault India supplies genuine academic, competitive exam, and general literature titles across India and 40+ international destinations."
  );

  // Add Book Form
  const [newBookTitle, setNewBookTitle] = useState("");
  const [newBookAuthor, setNewBookAuthor] = useState("");
  const [newBookPublisher, setNewBookPublisher] = useState("Pearson");
  const [newBookIsbn, setNewBookIsbn] = useState("9789356069999");
  const [newBookPrice, setNewBookPrice] = useState(499);
  const [newBookMrp, setNewBookMrp] = useState(699);

  if (role !== "ADMIN" && role !== "MANAGER") {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-stone-border bg-paper p-8 shadow-sm space-y-4">
          <ShieldAlert className="mx-auto h-12 w-12 text-red-600" />
          <h1 className="font-serif text-2xl font-bold text-ink">
            403 Forbidden — Admin / Manager Only
          </h1>
          <p className="text-sm text-ink-muted">
            Current role <strong className="font-mono">{role}</strong> cannot access `/admin` or
            `/api/admin/*` routes. Switch preview role below to test <strong>MANAGER</strong> or{" "}
            <strong>ADMIN</strong>.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              onClick={() => setRole("MANAGER")}
              className="rounded-xl border border-stone-border bg-cream px-4 py-2.5 text-sm font-bold text-ink hover:bg-sand cursor-pointer"
            >
              Preview as MANAGER
            </button>
            <button
              onClick={() => setRole("ADMIN")}
              className="rounded-xl bg-terracotta px-5 py-2.5 text-sm font-bold text-white hover:bg-terracotta-dark cursor-pointer"
            >
              Preview as ADMIN (Owner)
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isAdminOnlyTab = (t: AdminTab) =>
    t === "users" || t === "settings" || t === "audit" || t === "payments";

  const adminNav: {
    id: AdminTab;
    label: string;
    icon: React.ElementType;
    adminOnly?: boolean;
  }[] = [
    { id: "dashboard", label: "Dashboard & KPIs", icon: BarChart3 },
    { id: "books", label: "Books & CSV", icon: BookOpen },
    { id: "categories", label: "15 Categories Tree", icon: FolderTree },
    { id: "orders", label: "Orders & Refunds", icon: Package },
    { id: "payments", label: "Payments & Recon", icon: CreditCard, adminOnly: true },
    { id: "users", label: "Users & Roles", icon: Users, adminOnly: true },
    { id: "tickets", label: "Help Desk Tickets", icon: HelpCircle },
    { id: "reviews", label: "Reviews Moderation", icon: Star },
    { id: "settings", label: "Discounts, Shipping & FX", icon: Settings, adminOnly: true },
    { id: "content", label: "Content Pages", icon: FileText },
    { id: "audit", label: "Audit Log", icon: Activity, adminOnly: true },
  ];

  const totalRevenueINR = orders.reduce((s, o) => s + o.totalINR, 0);
  const lowStockBooks = books.filter((b) => b.stock <= 25);
  const filteredBooks = books.filter(
    (b) =>
      b.title.toLowerCase().includes(bookSearch.toLowerCase()) ||
      b.isbn13.includes(bookSearch) ||
      b.author.toLowerCase().includes(bookSearch.toLowerCase())
  );

  const filteredPayments = orders.filter(
    (o) =>
      (paymentProviderFilter === "ALL" || o.provider === paymentProviderFilter) &&
      (paymentCurrencyFilter === "ALL" || o.currency === paymentCurrencyFilter)
  );

  const handleCreateBook = (e: React.FormEvent) => {
    e.preventDefault();
    const created: Book = {
      id: `bk-${Date.now()}`,
      slug: newBookTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      title: newBookTitle,
      isbn10: newBookIsbn.slice(-10),
      isbn13: newBookIsbn,
      author: newBookAuthor || "Editorial Team",
      publisher: newBookPublisher,
      edition: "1st Edition",
      language: "English",
      format: "Paperback",
      condition: "New",
      subject: "Academic",
      countryOfOrigin: "India",
      categorySlug: "higher-education-university",
      subcategorySlug: "ug-textbooks",
      mrp: Number(newBookMrp),
      price: Number(newBookPrice),
      discountPercent: Math.round(((newBookMrp - newBookPrice) / newBookMrp) * 100),
      stock: 50,
      pages: 420,
      publishedYear: 2026,
      avgRating: 5.0,
      ratingCount: 1,
      isNewArrival: true,
      isBestSeller: false,
      salesCount: 0,
      description: "Newly added title from the Admin Panel.",
      coverPalette: { bg: "#1E293B", accent: "#F59E0B", text: "#FFFFFF", badge: "NEW" },
    };
    addOrUpdateBook(created);
    setShowAddBookModal(false);
    setNewBookTitle("");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      {/* Top Admin Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-stone-border pb-4">
        <div>
          <span className="rounded bg-terracotta px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
            Phase 7 Admin Panel • Signed in as {role}
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink mt-1">
            Store Operations &amp; Control Center
          </h1>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-ink-muted">Operator:</span>
          <strong className="text-ink">{currentUserName}</strong>
          <button
            onClick={() => setRole(role === "ADMIN" ? "MANAGER" : "ADMIN")}
            className="ml-2 rounded-lg border border-stone-border bg-paper px-3 py-1.5 font-bold text-terracotta hover:bg-sand cursor-pointer"
          >
            Toggle {role === "ADMIN" ? "MANAGER" : "ADMIN"} View
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sidebar / Mobile Scroll Tabs */}
        <aside className="lg:col-span-3 rounded-2xl border border-stone-border bg-paper p-2 sm:p-3 shadow-xs">
          <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0 scrollbar-thin">
            {adminNav.map((item) => {
              const Icon = item.icon;
              const locked = Boolean(item.adminOnly && role === "MANAGER");
              return (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id)}
                  className={`flex shrink-0 items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                    tab === item.id
                      ? "bg-ink text-white"
                      : locked
                        ? "text-ink-muted/60 hover:bg-sand/60"
                        : "text-ink-muted hover:bg-sand hover:text-ink"
                  }`}
                >
                  <span className="flex items-center gap-2.5 whitespace-nowrap">
                    <Icon className="h-4 w-4 shrink-0" />
                    {item.label}
                  </span>
                  {locked && <Lock className="h-3.5 w-3.5 shrink-0 text-amber-600" />}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Panel */}
        <div className="lg:col-span-9 space-y-6 min-w-0">
          {/* RBAC Guard when MANAGER opens ADMIN-only section */}
          {role === "MANAGER" && isAdminOnlyTab(tab) ? (
            <div className="rounded-2xl border border-amber-300 bg-amber-50 p-8 text-center space-y-3">
              <Lock className="mx-auto h-10 w-10 text-amber-700" />
              <h2 className="font-serif text-xl font-bold text-ink">
                403 Forbidden — ADMIN Clearance Required
              </h2>
              <p className="text-sm text-ink-muted max-w-md mx-auto">
                Per Section 3 &amp; Phase 7 Definition of Done, <strong>MANAGER</strong> staff
                cannot access Users &amp; Roles, Multi-Currency Settings, Payments Reconciliation, or
                Audit Logs.
              </p>
              <button
                onClick={() => setRole("ADMIN")}
                className="rounded-xl bg-ink px-5 py-2.5 text-xs font-bold text-white hover:bg-terracotta cursor-pointer"
              >
                Switch to ADMIN to Unlock
              </button>
            </div>
          ) : (
            <>
              {/* 1. DASHBOARD */}
              {tab === "dashboard" && (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {[
                      {
                        label: "Total Revenue (INR Base)",
                        value: formatINR(totalRevenueINR),
                        sub: "INR + Multi-Currency",
                      },
                      { label: "Total Orders", value: orders.length, sub: "Razorpay & Stripe" },
                      { label: "Registered Users", value: users.length, sub: "Active accounts" },
                      {
                        label: "Low Stock Alerts",
                        value: lowStockBooks.length,
                        sub: "≤ 25 units left",
                      },
                    ].map((kpi) => (
                      <div
                        key={kpi.label}
                        className="rounded-2xl border border-stone-border bg-paper p-4 shadow-xs"
                      >
                        <p className="text-xs font-semibold text-ink-muted">{kpi.label}</p>
                        <p className="mt-1 font-serif text-xl sm:text-2xl font-bold text-ink">
                          {kpi.value}
                        </p>
                        <p className="text-[11px] text-forest font-medium mt-0.5">{kpi.sub}</p>
                      </div>
                    ))}
                  </div>

                  {/* Clean Responsive Weekly Sales Bar Chart */}
                  <div className="rounded-2xl border border-stone-border bg-paper p-5 shadow-xs">
                    <h2 className="font-serif text-lg font-bold text-ink mb-4">
                      7-Day Revenue Trend (INR Equivalent)
                    </h2>
                    <div className="grid grid-cols-7 items-end gap-2 sm:gap-4 h-44 pt-4">
                      {[
                        { day: "Mon", val: 48, amt: "₹18k" },
                        { day: "Tue", val: 62, amt: "₹24k" },
                        { day: "Wed", val: 55, amt: "₹21k" },
                        { day: "Thu", val: 78, amt: "₹31k" },
                        { day: "Fri", val: 92, amt: "₹38k" },
                        { day: "Sat", val: 85, amt: "₹34k" },
                        { day: "Sun", val: 68, amt: "₹27k" },
                      ].map((bar) => (
                        <div key={bar.day} className="flex flex-col items-center h-full justify-end">
                          <span className="text-[10px] font-mono text-ink-muted mb-1">
                            {bar.amt}
                          </span>
                          <div
                            className="w-full max-w-[38px] rounded-t-lg bg-terracotta/85 hover:bg-terracotta transition-all"
                            style={{ height: `${bar.val}%` }}
                          />
                          <span className="mt-2 text-xs font-semibold text-ink">{bar.day}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Low stock alerts & Top sellers */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="rounded-2xl border border-stone-border bg-paper p-5 shadow-xs space-y-3">
                      <h3 className="font-serif text-base font-bold text-ink flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 text-amber-600" />
                        Low Stock Alerts
                      </h3>
                      {lowStockBooks.map((b) => (
                        <div
                          key={b.id}
                          className="flex items-center justify-between text-xs border-b border-stone-border/60 pb-2"
                        >
                          <span className="font-semibold text-ink truncate max-w-[70%]">
                            {b.title}
                          </span>
                          <span className="rounded bg-amber-100 px-2 py-0.5 font-mono font-bold text-amber-800">
                            {b.stock} left
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="rounded-2xl border border-stone-border bg-paper p-5 shadow-xs space-y-3">
                      <h3 className="font-serif text-base font-bold text-ink">Top Selling Titles</h3>
                      {[...books]
                        .sort((a, b) => b.salesCount - a.salesCount)
                        .slice(0, 4)
                        .map((b) => (
                          <div
                            key={b.id}
                            className="flex items-center justify-between text-xs border-b border-stone-border/60 pb-2"
                          >
                            <span className="font-semibold text-ink truncate max-w-[65%]">
                              {b.title}
                            </span>
                            <span className="font-mono font-bold text-forest">
                              {b.salesCount} sold
                            </span>
                          </div>
                        ))}
                    </div>
                  </div>
                </div>
              )}

              {/* 2. BOOKS & CSV */}
              {tab === "books" && (
                <div className="rounded-2xl border border-stone-border bg-paper p-5 shadow-xs space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-serif text-xl font-bold text-ink">
                      Catalogue Inventory ({books.length} books)
                    </h2>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => setShowCsvModal(true)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-stone-border bg-cream px-3.5 py-2 text-xs font-bold text-ink hover:bg-sand cursor-pointer"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        Bulk CSV Import/Export
                      </button>
                      <button
                        onClick={() => setShowAddBookModal(true)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-terracotta px-3.5 py-2 text-xs font-bold text-white hover:bg-terracotta-dark cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add New Book
                      </button>
                    </div>
                  </div>

                  <input
                    value={bookSearch}
                    onChange={(e) => setBookSearch(e.target.value)}
                    placeholder="Filter books by title, ISBN-13, or author..."
                    className="w-full rounded-xl border border-stone-border bg-cream px-4 py-2 text-sm"
                  />

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-stone-border text-ink-muted uppercase">
                          <th className="py-2.5 pr-3">Title &amp; Author</th>
                          <th className="py-2.5 px-3">ISBN-13</th>
                          <th className="py-2.5 px-3">Price</th>
                          <th className="py-2.5 px-3">Stock</th>
                          <th className="py-2.5 pl-3">Flags</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-border/60">
                        {filteredBooks.slice(0, 12).map((b) => (
                          <tr key={b.id} className="hover:bg-cream/50">
                            <td className="py-3 pr-3">
                              <p className="font-bold text-ink">{b.title}</p>
                              <p className="text-[11px] text-ink-muted">
                                {b.author} • {b.publisher}
                              </p>
                            </td>
                            <td className="py-3 px-3 font-mono">{b.isbn13}</td>
                            <td className="py-3 px-3 font-bold">{formatINR(b.price)}</td>
                            <td className="py-3 px-3 font-mono">{b.stock}</td>
                            <td className="py-3 pl-3">
                              <div className="flex flex-wrap gap-1.5">
                                <button
                                  onClick={() =>
                                    addOrUpdateBook({ ...b, isNewArrival: !b.isNewArrival })
                                  }
                                  className={`rounded px-2 py-0.5 text-[10px] font-bold cursor-pointer ${
                                    b.isNewArrival
                                      ? "bg-forest-light text-forest"
                                      : "bg-sand text-ink-muted"
                                  }`}
                                >
                                  New Arrival
                                </button>
                                <button
                                  onClick={() =>
                                    addOrUpdateBook({ ...b, isBestSeller: !b.isBestSeller })
                                  }
                                  className={`rounded px-2 py-0.5 text-[10px] font-bold cursor-pointer ${
                                    b.isBestSeller
                                      ? "bg-amber-100 text-amber-800"
                                      : "bg-sand text-ink-muted"
                                  }`}
                                >
                                  Best Seller
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* 3. CATEGORIES TREE */}
              {tab === "categories" && (
                <div className="rounded-2xl border border-stone-border bg-paper p-5 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-serif text-xl font-bold text-ink">
                      2-Level Category Tree (15 Main Categories)
                    </h2>
                    <button
                      onClick={() => showToast("Category order saved")}
                      className="rounded-xl bg-ink px-4 py-2 text-xs font-bold text-white cursor-pointer"
                    >
                      Save Ordering
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {CATEGORIES.map((cat, idx) => (
                      <div
                        key={cat.id}
                        className="rounded-xl border border-stone-border bg-cream/60 p-4 space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <h3 className="font-serif text-sm font-bold text-ink">
                            {idx + 1}. {cat.name}
                          </h3>
                          <span className="font-mono text-[11px] text-ink-muted">
                            {cat.subcategories.length} sub
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {cat.subcategories.map((s) => (
                            <span
                              key={s.id}
                              className="rounded-md bg-paper border border-stone-border px-2 py-0.5 text-[11px] text-ink-muted"
                            >
                              {s.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 4. ORDERS & REFUNDS */}
              {tab === "orders" && (
                <div className="rounded-2xl border border-stone-border bg-paper p-5 shadow-xs space-y-4">
                  <h2 className="font-serif text-xl font-bold text-ink">
                    Order Management &amp; Refunds
                  </h2>
                  <div className="space-y-3">
                    {orders.map((ord) => (
                      <div
                        key={ord.id}
                        className="rounded-xl border border-stone-border bg-cream/50 p-4 space-y-3 text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="font-mono text-sm font-bold text-ink">
                              {ord.orderNumber}
                            </span>
                            <span className="ml-2 font-semibold text-ink">
                              {ord.customerName}
                            </span>
                            <span className="ml-2 text-ink-muted">({ord.shippingAddress.country})</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-ink">
                              {formatPrice(ord.totalINR, ord.currency)}
                            </span>
                            <span className="rounded-full bg-forest-light px-2.5 py-0.5 font-bold text-forest">
                              {ord.status}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-border pt-3">
                          <div className="flex flex-wrap gap-1.5">
                            {(["PROCESSING", "SHIPPED", "DELIVERED", "REFUNDED"] as OrderStatus[]).map(
                              (st) => (
                                <button
                                  key={st}
                                  onClick={() =>
                                    updateOrderStatus(
                                      ord.id,
                                      st,
                                      st === "SHIPPED"
                                        ? `DHL-${Math.floor(100000 + Math.random() * 899999)}`
                                        : undefined
                                    )
                                  }
                                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                                    ord.status === st
                                      ? "bg-ink text-white"
                                      : "border border-stone-border bg-paper text-ink hover:bg-sand"
                                  }`}
                                >
                                  Mark {st}
                                </button>
                              )
                            )}
                          </div>
                          <button
                            onClick={() => window.print()}
                            className="rounded-lg border border-stone-border bg-paper px-3 py-1 font-bold text-ink hover:bg-sand cursor-pointer"
                          >
                            Print Packing Slip
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 5. PAYMENTS & RECONCILIATION (ADMIN ONLY, Phase 5A) */}
              {tab === "payments" && (
                <div className="rounded-2xl border border-stone-border bg-paper p-5 shadow-xs space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="font-serif text-xl font-bold text-ink">
                        Multi-Currency Payments &amp; Payout Reconciliation
                      </h2>
                      <p className="text-xs text-ink-muted">
                        Phase 5A: Filter Razorpay (INR) and Stripe (USD/EUR/GBP/AED) transactions.
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <select
                        value={paymentProviderFilter}
                        onChange={(e) => setPaymentProviderFilter(e.target.value)}
                        className="rounded-xl border border-stone-border bg-cream px-3 py-1.5 text-xs font-bold"
                      >
                        <option value="ALL">All Providers</option>
                        <option value="RAZORPAY">Razorpay</option>
                        <option value="STRIPE">Stripe</option>
                        <option value="COD">COD</option>
                      </select>
                      <select
                        value={paymentCurrencyFilter}
                        onChange={(e) => setPaymentCurrencyFilter(e.target.value)}
                        className="rounded-xl border border-stone-border bg-cream px-3 py-1.5 text-xs font-bold"
                      >
                        <option value="ALL">All Currencies</option>
                        <option value="INR">INR (₹)</option>
                        <option value="USD">USD ($)</option>
                        <option value="GBP">GBP (£)</option>
                        <option value="EUR">EUR (€)</option>
                      </select>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-stone-border text-ink-muted uppercase">
                          <th className="py-2 pr-3">Order</th>
                          <th className="py-2 px-3">Provider</th>
                          <th className="py-2 px-3">Charged</th>
                          <th className="py-2 px-3">INR Equiv</th>
                          <th className="py-2 px-3">Est. Fee (2%)</th>
                          <th className="py-2 pl-3">Reconciliation</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-border/60">
                        {filteredPayments.map((o) => (
                          <tr key={o.id}>
                            <td className="py-3 pr-3 font-mono font-bold text-ink">
                              {o.orderNumber}
                              <span className="block text-[10px] font-normal text-ink-muted">
                                {o.providerPaymentId}
                              </span>
                            </td>
                            <td className="py-3 px-3 font-bold">{o.provider}</td>
                            <td className="py-3 px-3 font-bold">
                              {formatPrice(o.totalINR, o.currency)}
                            </td>
                            <td className="py-3 px-3">{formatINR(o.totalINR)}</td>
                            <td className="py-3 px-3 text-ink-muted">
                              {formatINR(Math.round(o.totalINR * 0.02))}
                            </td>
                            <td className="py-3 pl-3">
                              <span className="rounded-full bg-forest-light px-2.5 py-0.5 font-bold text-forest">
                                Matched
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* 6. USERS & ROLES (ADMIN ONLY) */}
              {tab === "users" && (
                <div className="rounded-2xl border border-stone-border bg-paper p-5 shadow-xs space-y-4">
                  <h2 className="font-serif text-xl font-bold text-ink">
                    User &amp; Role Management (RBAC)
                  </h2>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-stone-border text-ink-muted uppercase">
                          <th className="py-2 pr-3">User</th>
                          <th className="py-2 px-3">Role</th>
                          <th className="py-2 px-3">Status</th>
                          <th className="py-2 pl-3">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-border/60">
                        {users.map((u) => {
                          const isPrimaryAdmin = u.id === "usr-1";
                          return (
                            <tr key={u.id}>
                              <td className="py-3 pr-3">
                                <p className="font-bold text-ink">{u.name}</p>
                                <p className="text-[11px] text-ink-muted">{u.email}</p>
                              </td>
                              <td className="py-3 px-3">
                                <select
                                  disabled={isPrimaryAdmin}
                                  value={u.role}
                                  onChange={(e) =>
                                    updateUserRole(
                                      u.id,
                                      e.target.value as "USER" | "MANAGER" | "ADMIN"
                                    )
                                  }
                                  className="rounded-lg border border-stone-border bg-cream px-2 py-1 font-bold disabled:opacity-60"
                                >
                                  <option value="USER">USER</option>
                                  <option value="MANAGER">MANAGER</option>
                                  <option value="ADMIN">ADMIN</option>
                                </select>
                              </td>
                              <td className="py-3 px-3">
                                <span
                                  className={`rounded-full px-2.5 py-0.5 font-bold ${
                                    u.isActive
                                      ? "bg-forest-light text-forest"
                                      : "bg-red-100 text-red-700"
                                  }`}
                                >
                                  {u.isActive ? "Active" : "Suspended"}
                                </span>
                              </td>
                              <td className="py-3 pl-3">
                                <div className="flex gap-2">
                                  {!isPrimaryAdmin && (
                                    <button
                                      onClick={() => toggleUserActive(u.id)}
                                      className="rounded-lg border border-stone-border px-2.5 py-1 font-semibold hover:bg-sand cursor-pointer"
                                    >
                                      {u.isActive ? "Deactivate" : "Activate"}
                                    </button>
                                  )}
                                  <button
                                    onClick={() => showToast(`Password reset sent to ${u.email}`)}
                                    className="rounded-lg border border-stone-border px-2.5 py-1 font-semibold hover:bg-sand cursor-pointer"
                                  >
                                    Force Reset
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* 7. HELP DESK TICKETS */}
              {tab === "tickets" && (
                <div className="space-y-4">
                  {tickets.map((t) => (
                    <div
                      key={t.id}
                      className="rounded-2xl border border-stone-border bg-paper p-5 shadow-xs space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-border pb-3">
                        <div>
                          <span className="font-mono text-xs font-bold text-terracotta">
                            {t.ticketNumber}
                          </span>
                          <h3 className="font-serif text-base font-bold text-ink">{t.subject}</h3>
                          <p className="text-xs text-ink-muted">
                            From: {t.customerName} ({t.customerEmail}) • Assigned: {t.assignedTo}
                          </p>
                        </div>
                        <select
                          value={t.status}
                          onChange={(e) =>
                            updateTicketStatus(t.id, e.target.value as TicketStatus)
                          }
                          className="rounded-xl border border-stone-border bg-cream px-3 py-1.5 text-xs font-bold"
                        >
                          <option value="OPEN">OPEN</option>
                          <option value="IN_PROGRESS">IN_PROGRESS</option>
                          <option value="RESOLVED">RESOLVED</option>
                          <option value="CLOSED">CLOSED</option>
                        </select>
                      </div>

                      <div className="space-y-2 text-xs">
                        {t.messages.map((m) => (
                          <div key={m.id} className="rounded-xl bg-cream p-3">
                            <strong>{m.sender}:</strong> {m.body}
                          </div>
                        ))}
                      </div>

                      <div className="flex gap-2">
                        <input
                          value={staffReply[t.id] || ""}
                          onChange={(e) =>
                            setStaffReply({ ...staffReply, [t.id]: e.target.value })
                          }
                          placeholder="Reply as Support Staff..."
                          className="flex-1 rounded-xl border border-stone-border bg-cream px-3 py-2 text-xs"
                        />
                        <button
                          onClick={() => {
                            const txt = staffReply[t.id];
                            if (!txt?.trim()) return;
                            replyTicket(t.id, txt.trim(), "STAFF");
                            setStaffReply({ ...staffReply, [t.id]: "" });
                          }}
                          className="rounded-xl bg-ink px-4 py-2 text-xs font-bold text-white hover:bg-terracotta cursor-pointer"
                        >
                          Send Staff Reply
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* 8. REVIEWS MODERATION */}
              {tab === "reviews" && (
                <div className="rounded-2xl border border-stone-border bg-paper p-5 shadow-xs space-y-3">
                  <h2 className="font-serif text-xl font-bold text-ink">
                    Customer Reviews Moderation
                  </h2>
                  {reviews.map((r) => (
                    <div
                      key={r.id}
                      className="flex items-start justify-between gap-4 rounded-xl border border-stone-border bg-cream/60 p-4 text-xs"
                    >
                      <div>
                        <p className="font-bold text-terracotta">{r.bookTitle}</p>
                        <p className="font-bold text-ink mt-0.5">
                          {r.title} ({r.rating}★) — by {r.userName}
                        </p>
                        <p className="text-ink-muted mt-1">{r.comment}</p>
                      </div>
                      <button
                        onClick={() => deleteReview(r.id)}
                        className="rounded-lg border border-red-300 px-3 py-1 font-bold text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* 9. SETTINGS: DISCOUNTS, SHIPPING & MULTI-CURRENCY (ADMIN ONLY) */}
              {tab === "settings" && (
                <div className="space-y-6">
                  <div className="rounded-2xl border border-stone-border bg-paper p-5 shadow-xs space-y-4">
                    <h2 className="font-serif text-xl font-bold text-ink">
                      Payment Providers &amp; Multi-Currency Exchange Rates
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                      <label className="flex items-center justify-between rounded-xl border border-stone-border bg-cream p-3.5 cursor-pointer">
                        <span className="font-bold text-ink">Razorpay (India INR)</span>
                        <input
                          type="checkbox"
                          checked={razorpayEnabled}
                          onChange={(e) => setRazorpayEnabled(e.target.checked)}
                          className="accent-terracotta"
                        />
                      </label>
                      <label className="flex items-center justify-between rounded-xl border border-stone-border bg-cream p-3.5 cursor-pointer">
                        <span className="font-bold text-ink">Stripe (International)</span>
                        <input
                          type="checkbox"
                          checked={stripeEnabled}
                          onChange={(e) => setStripeEnabled(e.target.checked)}
                          className="accent-terracotta"
                        />
                      </label>
                      <label className="flex items-center justify-between rounded-xl border border-stone-border bg-cream p-3.5 cursor-pointer">
                        <span className="font-bold text-ink">Cash on Delivery (IN)</span>
                        <input
                          type="checkbox"
                          checked={codEnabled}
                          onChange={(e) => setCodEnabled(e.target.checked)}
                          className="accent-terracotta"
                        />
                      </label>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
                      {Object.values(CURRENCIES).map((c) => (
                        <div
                          key={c.code}
                          className="rounded-xl border border-stone-border bg-cream/60 p-3"
                        >
                          <p className="font-bold text-ink">
                            {c.code} ({c.symbol})
                          </p>
                          <p className="font-mono text-ink-muted mt-1">
                            1 INR = {c.rateFromINR}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-xs">
                      <div>
                        <label className="block font-bold text-ink mb-1">
                          Retail Minimum Order Value (INR)
                        </label>
                        <input
                          type="number"
                          value={minOrderINR}
                          onChange={(e) => setMinOrderINR(Number(e.target.value))}
                          className="w-full rounded-xl border border-stone-border bg-cream px-3 py-2"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-ink mb-1">
                          Institutional Tier-2 Bulk Discount (%)
                        </label>
                        <input
                          type="number"
                          value={bulkDiscountPct}
                          onChange={(e) => setBulkDiscountPct(Number(e.target.value))}
                          className="w-full rounded-xl border border-stone-border bg-cream px-3 py-2"
                        />
                      </div>
                    </div>

                    <button
                      onClick={() => showToast("Settings & exchange rates saved")}
                      className="inline-flex items-center gap-2 rounded-xl bg-ink px-5 py-2.5 text-xs font-bold text-white hover:bg-terracotta cursor-pointer"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Save Rules &amp; Sync Rates
                    </button>
                  </div>
                </div>
              )}

              {/* 10. CONTENT PAGES EDITOR */}
              {tab === "content" && (
                <div className="rounded-2xl border border-stone-border bg-paper p-5 shadow-xs space-y-4">
                  <h2 className="font-serif text-xl font-bold text-ink">
                    Storefront Info Pages CMS
                  </h2>
                  <select
                    value={contentPageKey}
                    onChange={(e) => setContentPageKey(e.target.value)}
                    className="rounded-xl border border-stone-border bg-cream px-3.5 py-2 text-sm font-semibold"
                  >
                    {[
                      "About Us",
                      "Our Product",
                      "Shipping",
                      "Minimums & Discounts",
                      "FAQs",
                      "Privacy & Legal",
                      "Terms of Use",
                      "Our Location",
                    ].map((p) => (
                      <option key={p}>{p}</option>
                    ))}
                  </select>
                  <textarea
                    rows={5}
                    value={contentDraft}
                    onChange={(e) => setContentDraft(e.target.value)}
                    className="w-full rounded-xl border border-stone-border bg-cream p-4 text-sm"
                  />
                  <button
                    onClick={() => showToast(`Updated "${contentPageKey}" page content`)}
                    className="rounded-xl bg-terracotta px-5 py-2.5 text-xs font-bold text-white cursor-pointer"
                  >
                    Publish Page Update
                  </button>
                </div>
              )}

              {/* 11. AUDIT LOG (ADMIN ONLY) */}
              {tab === "audit" && (
                <div className="rounded-2xl border border-stone-border bg-paper p-5 shadow-xs space-y-3">
                  <h2 className="font-serif text-xl font-bold text-ink">
                    Admin &amp; Manager Audit Log
                  </h2>
                  {auditLogs.map((log) => (
                    <div
                      key={log.id}
                      className="rounded-xl border border-stone-border bg-cream/60 p-3.5 text-xs flex flex-wrap justify-between gap-2"
                    >
                      <div>
                        <span className="font-mono font-bold text-terracotta">{log.action}</span>
                        <span className="ml-2 font-bold text-ink">
                          {log.entity} ({log.entityId})
                        </span>
                        <p className="text-ink-muted mt-0.5">{log.meta}</p>
                      </div>
                      <div className="text-right text-ink-muted">
                        <p className="font-semibold text-ink">
                          {log.actor} ({log.actorRole})
                        </p>
                        <p>{log.createdAt}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Add Book Modal */}
      {showAddBookModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/50 backdrop-blur-xs">
          <form
            onSubmit={handleCreateBook}
            className="w-full max-w-md rounded-2xl border border-stone-border bg-paper p-6 shadow-2xl space-y-3"
          >
            <h3 className="font-serif text-xl font-bold text-ink">Add New Book to Catalogue</h3>
            <input
              required
              placeholder="Book Title"
              value={newBookTitle}
              onChange={(e) => setNewBookTitle(e.target.value)}
              className="w-full rounded-xl border border-stone-border bg-cream px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="Author Name"
              value={newBookAuthor}
              onChange={(e) => setNewBookAuthor(e.target.value)}
              className="w-full rounded-xl border border-stone-border bg-cream px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                required
                placeholder="Publisher"
                value={newBookPublisher}
                onChange={(e) => setNewBookPublisher(e.target.value)}
                className="rounded-xl border border-stone-border bg-cream px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="ISBN-13"
                value={newBookIsbn}
                onChange={(e) => setNewBookIsbn(e.target.value)}
                className="rounded-xl border border-stone-border bg-cream px-3 py-2 text-sm font-mono"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                required
                placeholder="Sale Price (INR)"
                value={newBookPrice}
                onChange={(e) => setNewBookPrice(Number(e.target.value))}
                className="rounded-xl border border-stone-border bg-cream px-3 py-2 text-sm"
              />
              <input
                type="number"
                required
                placeholder="MRP (INR)"
                value={newBookMrp}
                onChange={(e) => setNewBookMrp(Number(e.target.value))}
                className="rounded-xl border border-stone-border bg-cream px-3 py-2 text-sm"
              />
            </div>
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddBookModal(false)}
                className="flex-1 rounded-xl border border-stone-border py-2.5 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 rounded-xl bg-terracotta py-2.5 text-xs font-bold text-white cursor-pointer"
              >
                Save Book
              </button>
            </div>
          </form>
        </div>
      )}

      {/* CSV Import/Export Modal */}
      {showCsvModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/50 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-stone-border bg-paper p-6 shadow-2xl space-y-4">
            <h3 className="font-serif text-xl font-bold text-ink">Bulk CSV Import / Export</h3>
            <p className="text-xs text-ink-muted">
              Columns: `isbn13, title, author, publisher, edition, price, mrp, stock, categorySlug`.
            </p>
            <div className="rounded-xl border-2 border-dashed border-stone-border bg-cream p-6 text-center text-xs text-ink-muted">
              Drag &amp; drop CSV file here or click below to simulate import.
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setShowCsvModal(false);
                  showToast("Exported 24 books to books-catalogue.csv");
                }}
                className="flex-1 rounded-xl border border-stone-border py-2.5 text-xs font-bold cursor-pointer"
              >
                Export CSV
              </button>
              <button
                onClick={() => {
                  setShowCsvModal(false);
                  showToast("Simulated CSV validation & import complete");
                }}
                className="flex-1 rounded-xl bg-ink py-2.5 text-xs font-bold text-white cursor-pointer"
              >
                Simulate Import
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
