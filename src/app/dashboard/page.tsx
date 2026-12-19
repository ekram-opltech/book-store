"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Heart,
  HelpCircle,
  LayoutDashboard,
  ListChecks,
  Lock,
  MapPin,
  MessageSquare,
  Package,
  Plus,
  Printer,
  RefreshCw,
  Shield,
  ShoppingCart,
  Star,
  Trash2,
  User,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatINR, formatPrice } from "@/lib/currency";
import { BookCover } from "@/components/BookCover";

type DashTab =
  | "overview"
  | "profile"
  | "orders"
  | "lists"
  | "wishlist"
  | "tickets"
  | "reviews"
  | "security";

function DashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const paramTab = (searchParams.get("tab") as DashTab) || "overview";

  const {
    role,
    setRole,
    currentUserName,
    currentUserEmail,
    currency,
    books,
    orders,
    updateOrderStatus,
    addToCart,
    wishlist,
    toggleWishlist,
    lists,
    createList,
    deleteList,
    removeBookFromList,
    addresses,
    addAddress,
    deleteAddress,
    tickets,
    createTicket,
    replyTicket,
    reviews,
    deleteReview,
    showToast,
  } = useStore();

  const [tab, setTab] = useState<DashTab>(paramTab);

  useEffect(() => {
    setTab(paramTab);
  }, [paramTab]);

  const handleTabChange = (nextTab: DashTab) => {
    setTab(nextTab);
    router.replace(`/dashboard?tab=${nextTab}`, { scroll: false });
  };
  const [orderFilter, setOrderFilter] = useState("ALL");
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  // Profile & Address forms
  const [profileName, setProfileName] = useState(currentUserName);
  const [profilePhone, setProfilePhone] = useState("+91 98450 11223");

  useEffect(() => {
    setProfileName(currentUserName);
    setProfilePhone(
      role === "ADMIN"
        ? "+91 98200 10001"
        : role === "MANAGER"
          ? "+91 98200 10002"
          : "+91 98450 11223"
    );
  }, [currentUserName, role]);
  const [newListName, setNewListName] = useState("");
  const [newListDesc, setNewListDesc] = useState("");

  // Ticket forms
  const [tktSubject, setTktSubject] = useState("");
  const [tktCategory, setTktCategory] = useState("Order & Shipping");
  const [tktPriority, setTktPriority] = useState<"LOW" | "MEDIUM" | "HIGH">("MEDIUM");
  const [tktMessage, setTktMessage] = useState("");
  const [ticketReply, setTicketReply] = useState<Record<string, string>>({});

  // Sessions mock
  const [sessions, setSessions] = useState([
    {
      id: "ses-1",
      device: "Chrome 132 on Windows 11 (Current)",
      ip: "103.21.124.88 • Bengaluru, IN",
      lastActive: "Active now",
      current: true,
    },
    {
      id: "ses-2",
      device: "Safari on iPhone 16 Pro",
      ip: "103.21.124.91 • Bengaluru, IN",
      lastActive: "2 hours ago",
      current: false,
    },
  ]);

  if (role === "GUEST") {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-stone-border bg-paper p-8 shadow-sm space-y-4">
          <Lock className="mx-auto h-10 w-10 text-terracotta" />
          <h1 className="font-serif text-2xl font-bold text-ink">Protected User Dashboard</h1>
          <p className="text-sm text-ink-muted">
            Unauthenticated guests are redirected to `/login?next=/dashboard`. Switch role to{" "}
            <strong>USER</strong> to preview the full Customer Dashboard.
          </p>
          <button
            onClick={() => setRole("USER")}
            className="rounded-xl bg-terracotta px-5 py-2.5 text-sm font-bold text-white cursor-pointer"
          >
            Preview as USER (Bhavna Kumari)
          </button>
        </div>
      </div>
    );
  }

  const navItems: { id: DashTab; label: string; icon: React.ElementType }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "profile", label: "My Profile", icon: User },
    { id: "orders", label: "Past Orders", icon: Package },
    { id: "lists", label: "My Lists", icon: ListChecks },
    { id: "wishlist", label: "My Wishlist", icon: Heart },
    { id: "tickets", label: "My Tickets (Help Desk)", icon: HelpCircle },
    { id: "reviews", label: "My Reviews", icon: Star },
    { id: "security", label: "Sessions & Security", icon: Shield },
  ];

  const myOrders = orders.filter((o) =>
    orderFilter === "ALL" ? true : o.status === orderFilter
  );
  const selectedOrder = orders.find((o) => o.id === selectedOrderId);
  const wishlistBooks = books.filter((b) => wishlist.includes(b.id));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-stone-border pb-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-terracotta">
            Phase 6 • User Dashboard
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink mt-1">
            Welcome, {currentUserName}
          </h1>
        </div>
        <Link
          href="/browse"
          className="rounded-xl border border-stone-border bg-paper px-4 py-2 text-xs font-bold text-ink hover:bg-sand"
        >
          ← Back to Storefront
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sidebar (Desktop) / Horizontal Tabs (Mobile & Tablet) */}
        <aside className="lg:col-span-3 rounded-2xl border border-stone-border bg-paper p-2 sm:p-3 shadow-xs">
          <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0 scrollbar-thin">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => handleTabChange(item.id)}
                  className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                    tab === item.id
                      ? "bg-ink text-white"
                      : "text-ink-muted hover:bg-sand hover:text-ink"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="whitespace-nowrap">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Content Panel */}
        <div className="lg:col-span-9 space-y-6">
          {/* 1. OVERVIEW */}
          {tab === "overview" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: "Total Orders", value: orders.length, sub: "Lifetime" },
                  { label: "Wishlist Items", value: wishlistBooks.length, sub: "Saved" },
                  { label: "My Book Lists", value: lists.length, sub: "Curated" },
                  {
                    label: "Open Tickets",
                    value: tickets.filter((t) => t.status !== "RESOLVED" && t.status !== "CLOSED").length,
                    sub: "Help Desk",
                  },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-stone-border bg-paper p-4 shadow-xs"
                  >
                    <p className="text-xs font-semibold text-ink-muted">{stat.label}</p>
                    <p className="mt-1 font-serif text-2xl font-bold text-ink">{stat.value}</p>
                    <p className="text-[11px] text-forest font-medium mt-0.5">{stat.sub}</p>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border border-stone-border bg-paper p-5 shadow-xs">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-serif text-lg font-bold text-ink">Recent Orders</h2>
                  <button
                    onClick={() => handleTabChange("orders")}
                    className="text-xs font-bold text-terracotta hover:underline cursor-pointer"
                  >
                    View all →
                  </button>
                </div>
                <div className="space-y-3">
                  {orders.slice(0, 3).map((ord) => (
                    <div
                      key={ord.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-border bg-cream/60 p-3.5 text-xs sm:text-sm"
                    >
                      <div>
                        <p className="font-mono font-bold text-ink">{ord.orderNumber}</p>
                        <p className="text-xs text-ink-muted">
                          {ord.createdAt} • {ord.items.length} item(s) • {ord.provider}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="rounded-full bg-forest-light px-2.5 py-0.5 text-[11px] font-bold text-forest">
                          {ord.status}
                        </span>
                        <span className="font-bold text-ink">
                          {formatPrice(ord.totalINR, currency)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 2. MY PROFILE & ADDRESSES */}
          {tab === "profile" && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-stone-border bg-paper p-6 shadow-xs space-y-4">
                <h2 className="font-serif text-xl font-bold text-ink">Personal Information</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <label className="block text-xs font-bold text-ink mb-1">Full Name</label>
                    <input
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="w-full rounded-xl border border-stone-border bg-cream px-3.5 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-ink mb-1">Email (Verified)</label>
                    <input
                      disabled
                      value={currentUserEmail}
                      className="w-full rounded-xl border border-stone-border bg-sand px-3.5 py-2.5 text-ink-muted"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-ink mb-1">Phone</label>
                    <input
                      value={profilePhone}
                      onChange={(e) => setProfilePhone(e.target.value)}
                      className="w-full rounded-xl border border-stone-border bg-cream px-3.5 py-2.5"
                    />
                  </div>
                  <div className="flex items-end">
                    <button
                      onClick={() => showToast("Profile updated")}
                      className="rounded-xl bg-ink px-5 py-2.5 text-sm font-bold text-white hover:bg-terracotta cursor-pointer"
                    >
                      Save Changes
                    </button>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-stone-border bg-paper p-6 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-xl font-bold text-ink flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-terracotta" />
                    Saved Addresses (India &amp; International)
                  </h2>
                  <button
                    onClick={() =>
                      addAddress({
                        label: "New Address",
                        name: currentUserName,
                        phone: "+91 98000 11223",
                        line1: "221B Park Street",
                        city: "Kolkata",
                        state: "West Bengal",
                        pincode: "700016",
                        country: "India",
                        countryCode: "IN",
                        isDefault: false,
                      })
                    }
                    className="rounded-lg bg-cream border border-stone-border px-3 py-1.5 text-xs font-bold text-ink hover:bg-sand cursor-pointer"
                  >
                    + Quick Add Sample Address
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {addresses.map((addr) => (
                    <div
                      key={addr.id}
                      className="rounded-xl border border-stone-border bg-cream/60 p-4 text-xs space-y-1 flex justify-between gap-2"
                    >
                      <div>
                        <p className="font-bold text-ink">
                          {addr.label}{" "}
                          {addr.isDefault && (
                            <span className="ml-1 rounded bg-forest-light px-1.5 py-0.5 text-[10px] text-forest">
                              Default
                            </span>
                          )}
                        </p>
                        <p className="text-ink mt-1">{addr.line1}</p>
                        <p className="text-ink-muted">
                          {addr.city}, {addr.state} — {addr.pincode}, {addr.country}
                        </p>
                        <p className="text-ink-muted">{addr.phone}</p>
                      </div>
                      <button
                        onClick={() => deleteAddress(addr.id)}
                        className="text-ink-muted hover:text-red-600 h-fit cursor-pointer"
                        aria-label="Delete address"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 3. PAST ORDERS */}
          {tab === "orders" && (
            <div className="rounded-2xl border border-stone-border bg-paper p-5 sm:p-6 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-serif text-xl font-bold text-ink">Past Orders &amp; Invoices</h2>
                <select
                  value={orderFilter}
                  onChange={(e) => setOrderFilter(e.target.value)}
                  className="rounded-xl border border-stone-border bg-cream px-3 py-1.5 text-xs font-bold text-ink"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="PAID">Paid</option>
                  <option value="PROCESSING">Processing</option>
                  <option value="SHIPPED">Shipped</option>
                  <option value="DELIVERED">Delivered</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>

              <div className="space-y-3">
                {myOrders.map((ord) => (
                  <div
                    key={ord.id}
                    className="rounded-xl border border-stone-border bg-cream/40 p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-border pb-3">
                      <div className="text-xs">
                        <span className="font-mono text-sm font-bold text-ink">
                          {ord.orderNumber}
                        </span>
                        <span className="ml-2 text-ink-muted">Placed on {ord.createdAt}</span>
                        {ord.trackingId && (
                          <span className="ml-2 font-mono text-forest">
                            Track: {ord.trackingId}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-sand px-2.5 py-0.5 text-[11px] font-bold text-ink">
                          {ord.provider} ({ord.currency})
                        </span>
                        <span className="rounded-full bg-forest-light px-2.5 py-0.5 text-[11px] font-bold text-forest">
                          {ord.status}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
                      <div>
                        <p className="font-semibold text-ink">
                          {ord.items.map((i) => `${i.title} (×${i.quantity})`).join(", ")}
                        </p>
                        <p className="text-xs text-ink-muted mt-0.5">
                          Total: <strong className="text-ink">{formatINR(ord.totalINR)}</strong>
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() =>
                            setSelectedOrderId(selectedOrderId === ord.id ? null : ord.id)
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-stone-border bg-paper px-3 py-1.5 text-xs font-bold text-ink hover:bg-sand cursor-pointer"
                        >
                          <Printer className="h-3.5 w-3.5" />
                          Invoice / Details
                        </button>
                        <button
                          onClick={() => {
                            ord.items.forEach((i) => addToCart(i.bookId, i.quantity));
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-ink px-3 py-1.5 text-xs font-bold text-white hover:bg-terracotta cursor-pointer"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                          Reorder
                        </button>
                        {(ord.status === "PAID" || ord.status === "PROCESSING") && (
                          <button
                            onClick={() => updateOrderStatus(ord.id, "CANCELLED")}
                            className="rounded-lg border border-red-300 px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-50 cursor-pointer"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>

                    {selectedOrder?.id === ord.id && (
                      <div className="rounded-xl border border-stone-border bg-paper p-4 text-xs space-y-2">
                        <div className="flex justify-between font-bold text-ink">
                          <span>Tax / Export Invoice ({ord.orderNumber})</span>
                          <span>Payment ID: {ord.providerPaymentId}</span>
                        </div>
                        <p className="text-ink-muted">
                          Ship to: {ord.shippingAddress.name}, {ord.shippingAddress.line1},{" "}
                          {ord.shippingAddress.city}, {ord.shippingAddress.country}
                        </p>
                        <button
                          onClick={() => window.print()}
                          className="rounded-lg bg-terracotta px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                        >
                          Download / Print PDF
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. MY LISTS */}
          {tab === "lists" && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-stone-border bg-paper p-5 shadow-xs">
                <h2 className="font-serif text-xl font-bold text-ink mb-3">Create New Book List</h2>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newListName.trim()) return;
                    createList(newListName.trim(), newListDesc.trim());
                    setNewListName("");
                    setNewListDesc("");
                  }}
                  className="flex flex-col sm:flex-row gap-2.5"
                >
                  <input
                    required
                    value={newListName}
                    onChange={(e) => setNewListName(e.target.value)}
                    placeholder="List name (e.g., Semester 5 Syllabus)"
                    className="flex-1 rounded-xl border border-stone-border bg-cream px-3.5 py-2 text-sm"
                  />
                  <input
                    value={newListDesc}
                    onChange={(e) => setNewListDesc(e.target.value)}
                    placeholder="Short note (optional)"
                    className="flex-1 rounded-xl border border-stone-border bg-cream px-3.5 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-ink px-4 py-2 text-sm font-bold text-white hover:bg-terracotta cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    Create List
                  </button>
                </form>
              </div>

              {lists.map((list) => {
                const listBooks = books.filter((b) => list.bookIds.includes(b.id));
                return (
                  <div
                    key={list.id}
                    className="rounded-2xl border border-stone-border bg-paper p-5 shadow-xs space-y-4"
                  >
                    <div className="flex items-start justify-between gap-2 border-b border-stone-border pb-3">
                      <div>
                        <h3 className="font-serif text-lg font-bold text-ink">{list.name}</h3>
                        <p className="text-xs text-ink-muted">
                          {list.description || "Custom saved reading list"} • {listBooks.length}{" "}
                          books
                        </p>
                      </div>
                      <button
                        onClick={() => deleteList(list.id)}
                        className="text-xs font-bold text-red-600 hover:underline cursor-pointer"
                      >
                        Delete List
                      </button>
                    </div>
                    {listBooks.length === 0 ? (
                      <p className="text-xs text-ink-muted">
                        No books in this list yet. Use the List icon on any book card to add titles.
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {listBooks.map((b) => (
                          <div
                            key={b.id}
                            className="flex items-center gap-3 rounded-xl border border-stone-border bg-cream/60 p-3"
                          >
                            <BookCover book={b} size="xs" />
                            <div className="flex-1 min-w-0">
                              <Link
                                href={`/book/${b.slug}`}
                                className="font-serif text-xs font-bold text-ink hover:text-terracotta truncate block"
                              >
                                {b.title}
                              </Link>
                              <p className="text-[11px] text-ink-muted">
                                {formatPrice(b.price, currency)}
                              </p>
                            </div>
                            <button
                              onClick={() => addToCart(b.id)}
                              className="rounded-lg bg-ink p-2 text-white hover:bg-terracotta cursor-pointer"
                              title="Add to Cart"
                            >
                              <ShoppingCart className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => removeBookFromList(list.id, b.id)}
                              className="text-ink-muted hover:text-red-600 cursor-pointer"
                              title="Remove"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* 5. MY WISHLIST */}
          {tab === "wishlist" && (
            <div className="rounded-2xl border border-stone-border bg-paper p-5 sm:p-6 shadow-xs space-y-4">
              <h2 className="font-serif text-xl font-bold text-ink">
                My Wishlist ({wishlistBooks.length})
              </h2>
              {wishlistBooks.length === 0 ? (
                <p className="text-sm text-ink-muted">Your wishlist is empty.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {wishlistBooks.map((b) => (
                    <div
                      key={b.id}
                      className="flex items-center gap-4 rounded-xl border border-stone-border bg-cream/50 p-3.5"
                    >
                      <BookCover book={b} size="sm" />
                      <div className="flex-1 min-w-0 space-y-1">
                        <Link
                          href={`/book/${b.slug}`}
                          className="font-serif text-sm font-bold text-ink hover:text-terracotta line-clamp-1"
                        >
                          {b.title}
                        </Link>
                        <p className="text-xs text-ink-muted truncate">{b.author}</p>
                        <p className="text-sm font-bold text-ink">
                          {formatPrice(b.price, currency)}
                        </p>
                        <div className="flex gap-2 pt-1">
                          <button
                            onClick={() => addToCart(b.id)}
                            className="rounded-lg bg-ink px-3 py-1.5 text-xs font-bold text-white hover:bg-terracotta cursor-pointer"
                          >
                            Move to Cart
                          </button>
                          <button
                            onClick={() => toggleWishlist(b.id)}
                            className="rounded-lg border border-stone-border px-2.5 py-1.5 text-xs font-semibold text-ink-muted hover:text-red-600 cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 6. MY TICKETS (HELP DESK) */}
          {tab === "tickets" && (
            <div className="space-y-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!tktSubject.trim() || !tktMessage.trim()) return;
                  createTicket(tktSubject.trim(), tktCategory, tktPriority, tktMessage.trim());
                  setTktSubject("");
                  setTktMessage("");
                }}
                className="rounded-2xl border border-stone-border bg-paper p-5 sm:p-6 shadow-xs space-y-3"
              >
                <h2 className="font-serif text-xl font-bold text-ink">
                  Open New Help Desk Ticket
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    required
                    value={tktSubject}
                    onChange={(e) => setTktSubject(e.target.value)}
                    placeholder="Subject (e.g., GST Invoice / Missing Page)"
                    className="sm:col-span-2 rounded-xl border border-stone-border bg-cream px-3.5 py-2 text-sm"
                  />
                  <select
                    value={tktPriority}
                    onChange={(e) => setTktPriority(e.target.value as typeof tktPriority)}
                    className="rounded-xl border border-stone-border bg-cream px-3 py-2 text-sm"
                  >
                    <option value="LOW">Priority: Low</option>
                    <option value="MEDIUM">Priority: Medium</option>
                    <option value="HIGH">Priority: High</option>
                  </select>
                </div>
                <select
                  value={tktCategory}
                  onChange={(e) => setTktCategory(e.target.value)}
                  className="w-full sm:w-72 rounded-xl border border-stone-border bg-cream px-3 py-2 text-sm"
                >
                  <option>Order &amp; Shipping</option>
                  <option>Minimums &amp; Bulk Discounts</option>
                  <option>Payment &amp; Refunds</option>
                  <option>Digital Editions</option>
                </select>
                <textarea
                  rows={3}
                  required
                  value={tktMessage}
                  onChange={(e) => setTktMessage(e.target.value)}
                  placeholder="Describe your issue or institutional inquiry..."
                  className="w-full rounded-xl border border-stone-border bg-cream p-3.5 text-sm"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-terracotta px-5 py-2.5 text-sm font-bold text-white hover:bg-terracotta-dark cursor-pointer"
                >
                  Submit Ticket
                </button>
              </form>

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
                          {t.category} • Priority: {t.priority}
                        </p>
                      </div>
                      <span className="rounded-full bg-forest-light px-3 py-1 text-xs font-bold text-forest">
                        {t.status}
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      {t.messages.map((m) => (
                        <div
                          key={m.id}
                          className={`rounded-xl p-3 text-xs ${
                            m.senderRole === "STAFF"
                              ? "bg-forest-light/60 border border-forest/20 ml-4"
                              : "bg-cream border border-stone-border mr-4"
                          }`}
                        >
                          <div className="flex justify-between font-bold text-ink mb-1">
                            <span>{m.sender}</span>
                            <span className="text-ink-muted font-normal">{m.timestamp}</span>
                          </div>
                          <p className="text-ink">{m.body}</p>
                        </div>
                      ))}
                    </div>

                    <div className="flex gap-2 pt-1">
                      <input
                        value={ticketReply[t.id] || ""}
                        onChange={(e) =>
                          setTicketReply({ ...ticketReply, [t.id]: e.target.value })
                        }
                        placeholder="Write a reply..."
                        className="flex-1 rounded-xl border border-stone-border bg-cream px-3 py-2 text-xs"
                      />
                      <button
                        onClick={() => {
                          const msg = ticketReply[t.id];
                          if (!msg?.trim()) return;
                          replyTicket(t.id, msg.trim(), "USER");
                          setTicketReply({ ...ticketReply, [t.id]: "" });
                        }}
                        className="inline-flex items-center gap-1 rounded-xl bg-ink px-4 py-2 text-xs font-bold text-white hover:bg-terracotta cursor-pointer"
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                        Reply
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 7. MY REVIEWS */}
          {tab === "reviews" && (
            <div className="rounded-2xl border border-stone-border bg-paper p-5 sm:p-6 shadow-xs space-y-4">
              <h2 className="font-serif text-xl font-bold text-ink">My Book Reviews</h2>
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-xl border border-stone-border bg-cream/60 p-4 flex justify-between gap-4"
                >
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-terracotta">{rev.bookTitle}</p>
                    <p className="font-bold text-sm text-ink">{rev.title}</p>
                    <p className="text-xs text-ink-muted">{rev.comment}</p>
                  </div>
                  <button
                    onClick={() => deleteReview(rev.id)}
                    className="text-xs font-bold text-red-600 hover:underline h-fit cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* 8. SESSIONS & SECURITY */}
          {tab === "security" && (
            <div className="rounded-2xl border border-stone-border bg-paper p-5 sm:p-6 shadow-xs space-y-4">
              <h2 className="font-serif text-xl font-bold text-ink">
                Active Refresh Token Sessions
              </h2>
              <p className="text-xs text-ink-muted">
                Sessions are backed by hashed refresh tokens in `RefreshToken` table. Revoking a
                session invalidates its refresh cookie immediately.
              </p>
              <div className="space-y-3">
                {sessions.map((s) => (
                  <div
                    key={s.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-border bg-cream p-4 text-xs"
                  >
                    <div>
                      <p className="font-bold text-ink">{s.device}</p>
                      <p className="text-ink-muted mt-0.5">
                        {s.ip} • {s.lastActive}
                      </p>
                    </div>
                    {s.current ? (
                      <span className="rounded-full bg-forest-light px-3 py-1 font-bold text-forest">
                        Current Session
                      </span>
                    ) : (
                      <button
                        onClick={() => {
                          setSessions((prev) => prev.filter((x) => x.id !== s.id));
                          showToast("Session revoked");
                        }}
                        className="rounded-lg border border-red-300 px-3 py-1.5 font-bold text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        Revoke Session
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm">Loading dashboard...</div>}>
      <DashboardContent />
    </Suspense>
  );
}
