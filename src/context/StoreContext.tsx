"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { BOOKS } from "@/data/books";
import {
  INITIAL_ADDRESSES,
  INITIAL_AUDIT_LOGS,
  INITIAL_LISTS,
  INITIAL_ORDERS,
  INITIAL_REVIEWS,
  INITIAL_TICKETS,
  INITIAL_USERS,
} from "@/data/mockDb";
import {
  Address,
  AuditLogEntry,
  Book,
  BookList,
  CartItem,
  CurrencyCode,
  ManagedUser,
  Order,
  Review,
  Ticket,
  UserRole,
} from "@/types/bookstore";

interface StoreContextValue {
  // Demo Role & Auth State
  role: UserRole;
  setRole: (role: UserRole) => void;
  currentUserName: string;
  currentUserEmail: string;

  // Currency
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;

  // Catalogue
  books: Book[];
  addOrUpdateBook: (book: Book) => void;

  // Cart
  cart: CartItem[];
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (bookId: string, qty?: number) => void;
  updateCartQty: (bookId: string, qty: number) => void;
  removeFromCart: (bookId: string) => void;
  clearCart: () => void;

  // Wishlist & Lists
  wishlist: string[];
  toggleWishlist: (bookId: string) => void;
  lists: BookList[];
  createList: (name: string, description: string) => void;
  deleteList: (id: string) => void;
  addBookToList: (listId: string, bookId: string) => void;
  removeBookFromList: (listId: string, bookId: string) => void;

  // User Data
  addresses: Address[];
  addAddress: (addr: Omit<Address, "id">) => void;
  deleteAddress: (id: string) => void;
  orders: Order[];
  placeOrder: (order: Order) => void;
  updateOrderStatus: (orderId: string, status: Order["status"], trackingId?: string) => void;

  // Tickets & Reviews
  tickets: Ticket[];
  createTicket: (subject: string, category: string, priority: Ticket["priority"], message: string) => void;
  replyTicket: (ticketId: string, body: string, senderRole: "USER" | "STAFF") => void;
  updateTicketStatus: (ticketId: string, status: Ticket["status"]) => void;

  reviews: Review[];
  addReview: (review: Omit<Review, "id" | "createdAt" | "status">) => void;
  deleteReview: (id: string) => void;

  // Admin Users & Audit
  users: ManagedUser[];
  updateUserRole: (userId: string, newRole: ManagedUser["role"]) => void;
  toggleUserActive: (userId: string) => void;
  auditLogs: AuditLogEntry[];

  // Toast feedback
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [role, setRoleState] = useState<UserRole>("USER");
  const [currency, setCurrency] = useState<CurrencyCode>("INR");
  const [books, setBooks] = useState<Book[]>(BOOKS);
  const [cart, setCart] = useState<CartItem[]>([
    { bookId: "bk-02", quantity: 1 },
    { bookId: "bk-05", quantity: 2 },
  ]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [wishlist, setWishlist] = useState<string[]>(["bk-01", "bk-03", "bk-13"]);
  const [lists, setLists] = useState<BookList[]>(INITIAL_LISTS);
  const [addresses, setAddresses] = useState<Address[]>(INITIAL_ADDRESSES);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [tickets, setTickets] = useState<Ticket[]>(INITIAL_TICKETS);
  const [reviews, setReviews] = useState<Review[]>(INITIAL_REVIEWS);
  const [users, setUsers] = useState<ManagedUser[]>(INITIAL_USERS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 3000);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const setRole = (nextRole: UserRole) => {
    setRoleState(nextRole);
    showToast(`Switched preview mode to ${nextRole}`);
  };

  const currentUserName =
    role === "ADMIN"
      ? "Ekram Khan"
      : role === "MANAGER"
        ? "Anita Gour"
        : role === "USER"
          ? "Bhavna Kumari"
          : "Guest Visitor";

  const currentUserEmail =
    role === "ADMIN"
      ? "ekram.khan@bookvault.in"
      : role === "MANAGER"
        ? "anita.gour@bookvault.in"
        : role === "USER"
          ? "bhavna.kumari@example.in"
          : "";

  const addToCart = (bookId: string, qty = 1) => {
    const bk = books.find((b) => b.id === bookId);
    setCart((prev) => {
      const existing = prev.find((i) => i.bookId === bookId);
      if (existing) {
        return prev.map((i) =>
          i.bookId === bookId ? { ...i, quantity: Math.min(20, i.quantity + qty) } : i
        );
      }
      return [...prev, { bookId, quantity: qty }];
    });
    showToast(`Added "${bk?.title ?? "Book"}" to cart`);
  };

  const updateCartQty = (bookId: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(bookId);
      return;
    }
    setCart((prev) => prev.map((i) => (i.bookId === bookId ? { ...i, quantity: qty } : i)));
  };

  const removeFromCart = (bookId: string) => {
    setCart((prev) => prev.filter((i) => i.bookId !== bookId));
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = (bookId: string) => {
    if (role === "GUEST") {
      showToast("Sign in (or switch role to USER) to save to Wishlist");
      return;
    }
    setWishlist((prev) => {
      const exists = prev.includes(bookId);
      showToast(exists ? "Removed from Wishlist" : "Saved to My Wishlist");
      return exists ? prev.filter((id) => id !== bookId) : [...prev, bookId];
    });
  };

  const createList = (name: string, description: string) => {
    const newList: BookList = {
      id: `list-${Date.now()}`,
      name,
      description,
      bookIds: [],
      updatedAt: "2026-12-19",
    };
    setLists((prev) => [newList, ...prev]);
    showToast(`Created list "${name}"`);
  };

  const deleteList = (id: string) => {
    setLists((prev) => prev.filter((l) => l.id !== id));
    showToast("List deleted");
  };

  const addBookToList = (listId: string, bookId: string) => {
    setLists((prev) =>
      prev.map((l) =>
        l.id === listId && !l.bookIds.includes(bookId)
          ? { ...l, bookIds: [...l.bookIds, bookId], updatedAt: "2026-12-19" }
          : l
      )
    );
    showToast("Added book to list");
  };

  const removeBookFromList = (listId: string, bookId: string) => {
    setLists((prev) =>
      prev.map((l) =>
        l.id === listId ? { ...l, bookIds: l.bookIds.filter((b) => b !== bookId) } : l
      )
    );
  };

  const addAddress = (addr: Omit<Address, "id">) => {
    const created: Address = { ...addr, id: `addr-${Date.now()}` };
    setAddresses((prev) =>
      addr.isDefault ? [created, ...prev.map((a) => ({ ...a, isDefault: false }))] : [...prev, created]
    );
    showToast("Shipping address saved");
  };

  const deleteAddress = (id: string) => {
    setAddresses((prev) => prev.filter((a) => a.id !== id));
    showToast("Address removed");
  };

  const placeOrder = (order: Order) => {
    setOrders((prev) => [order, ...prev]);
    clearCart();
    showToast(`Order ${order.orderNumber} confirmed!`);
  };

  const updateOrderStatus = (orderId: string, status: Order["status"], trackingId?: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId ? { ...o, status, trackingId: trackingId ?? o.trackingId } : o
      )
    );
    setAuditLogs((prev) => [
      {
        id: `aud-${Date.now()}`,
        actor: currentUserName,
        actorRole: role === "MANAGER" ? "MANAGER" : "ADMIN",
        action: "UPDATE_ORDER_STATUS",
        entity: "Order",
        entityId: orderId,
        meta: `Changed status to ${status}${trackingId ? ` (${trackingId})` : ""}`,
        createdAt: "Just now",
      },
      ...prev,
    ]);
    showToast(`Order updated to ${status}`);
  };

  const createTicket = (
    subject: string,
    category: string,
    priority: Ticket["priority"],
    message: string
  ) => {
    const t: Ticket = {
      id: `tkt-${Date.now()}`,
      ticketNumber: `HLP-${Math.floor(4100 + Math.random() * 800)}`,
      subject,
      category,
      customerName: currentUserName,
      customerEmail: currentUserEmail,
      assignedTo: "Support Desk",
      status: "OPEN",
      priority,
      createdAt: "2026-12-19",
      updatedAt: "2026-12-19",
      messages: [
        {
          id: `msg-${Date.now()}`,
          sender: currentUserName,
          senderRole: "USER",
          body: message,
          timestamp: "Just now",
        },
      ],
    };
    setTickets((prev) => [t, ...prev]);
    showToast(`Ticket ${t.ticketNumber} submitted`);
  };

  const replyTicket = (ticketId: string, body: string, senderRole: "USER" | "STAFF") => {
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              updatedAt: "2026-12-19",
              status: senderRole === "STAFF" && t.status === "OPEN" ? "IN_PROGRESS" : t.status,
              messages: [
                ...t.messages,
                {
                  id: `msg-${Date.now()}`,
                  sender: senderRole === "STAFF" ? currentUserName : t.customerName,
                  senderRole,
                  body,
                  timestamp: "Just now",
                },
              ],
            }
          : t
      )
    );
    showToast("Reply sent");
  };

  const updateTicketStatus = (ticketId: string, status: Ticket["status"]) => {
    setTickets((prev) => prev.map((t) => (t.id === ticketId ? { ...t, status } : t)));
    showToast(`Ticket marked ${status}`);
  };

  const addReview = (review: Omit<Review, "id" | "createdAt" | "status">) => {
    const created: Review = {
      ...review,
      id: `rev-${Date.now()}`,
      createdAt: "2026-12-19",
      status: "PUBLISHED",
    };
    setReviews((prev) => [created, ...prev]);
    showToast("Thank you! Your review has been published.");
  };

  const deleteReview = (id: string) => {
    setReviews((prev) => prev.filter((r) => r.id !== id));
    showToast("Review removed");
  };

  const addOrUpdateBook = (book: Book) => {
    setBooks((prev) => {
      const exists = prev.some((b) => b.id === book.id);
      return exists ? prev.map((b) => (b.id === book.id ? book : b)) : [book, ...prev];
    });
    showToast(`Saved "${book.title}"`);
  };

  const updateUserRole = (userId: string, newRole: ManagedUser["role"]) => {
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u)));
    setAuditLogs((prev) => [
      {
        id: `aud-${Date.now()}`,
        actor: currentUserName,
        actorRole: "ADMIN",
        action: "CHANGE_USER_ROLE",
        entity: "User",
        entityId: userId,
        meta: `Updated role to ${newRole}`,
        createdAt: "Just now",
      },
      ...prev,
    ]);
    showToast(`User role updated to ${newRole}`);
  };

  const toggleUserActive = (userId: string) => {
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, isActive: !u.isActive } : u)));
    showToast("User status updated");
  };

  return (
    <StoreContext.Provider
      value={{
        role,
        setRole,
        currentUserName,
        currentUserEmail,
        currency,
        setCurrency,
        books,
        addOrUpdateBook,
        cart,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        wishlist,
        toggleWishlist,
        lists,
        createList,
        deleteList,
        addBookToList,
        removeBookFromList,
        addresses,
        addAddress,
        deleteAddress,
        orders,
        placeOrder,
        updateOrderStatus,
        tickets,
        createTicket,
        replyTicket,
        updateTicketStatus,
        reviews,
        addReview,
        deleteReview,
        users,
        updateUserRole,
        toggleUserActive,
        auditLogs,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
