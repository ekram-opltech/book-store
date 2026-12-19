export type UserRole = "GUEST" | "USER" | "MANAGER" | "ADMIN";

export type BookFormat = "Paperback" | "Hardcover" | "E-book" | "Audiobook";

export type CurrencyCode = "INR" | "USD" | "EUR" | "GBP" | "AED";

export interface CategoryNode {
  id: string;
  name: string;
  slug: string;
  icon: string;
  description: string;
  subcategories: {
    id: string;
    name: string;
    slug: string;
  }[];
}

export interface Book {
  id: string;
  slug: string;
  title: string;
  isbn10: string;
  isbn13: string;
  author: string;
  publisher: string;
  edition: string;
  language: string;
  format: BookFormat;
  condition: "New";
  subject: string;
  countryOfOrigin: string;
  categorySlug: string;
  subcategorySlug: string;
  mrp: number; // Base price in INR
  price: number; // Sale price in INR
  discountPercent: number;
  stock: number;
  pages: number;
  publishedYear: number;
  avgRating: number;
  ratingCount: number;
  isNewArrival: boolean;
  isBestSeller: boolean;
  salesCount: number;
  description: string;
  coverPalette: {
    bg: string;
    accent: string;
    text: string;
    badge: string;
  };
}

export interface Review {
  id: string;
  bookId: string;
  bookTitle: string;
  userName: string;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
  status: "PUBLISHED" | "FLAGGED";
}

export interface CartItem {
  bookId: string;
  quantity: number;
}

export interface BookList {
  id: string;
  name: string;
  description: string;
  bookIds: string[];
  updatedAt: string;
}

export interface Address {
  id: string;
  label: string;
  name: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  countryCode: string;
  isDefault: boolean;
}

export type OrderStatus =
  | "PENDING"
  | "PAID"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED"
  | "REFUNDED";

export type PaymentProvider = "RAZORPAY" | "STRIPE" | "PAYPAL" | "COD";

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  status: OrderStatus;
  currency: CurrencyCode;
  exchangeRate: number;
  subtotalINR: number;
  discountINR: number;
  shippingINR: number;
  taxINR: number;
  totalINR: number;
  totalInCurrency: number;
  provider: PaymentProvider;
  providerPaymentId: string;
  trackingId?: string;
  shippingAddress: Address;
  items: {
    bookId: string;
    title: string;
    author: string;
    isbn13: string;
    format: BookFormat;
    priceINR: number;
    quantity: number;
  }[];
  createdAt: string;
}

export type TicketStatus = "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";
export type TicketPriority = "LOW" | "MEDIUM" | "HIGH";

export interface Ticket {
  id: string;
  ticketNumber: string;
  subject: string;
  category: string;
  customerName: string;
  customerEmail: string;
  assignedTo?: string;
  status: TicketStatus;
  priority: TicketPriority;
  createdAt: string;
  updatedAt: string;
  messages: {
    id: string;
    sender: string;
    senderRole: "USER" | "STAFF";
    body: string;
    timestamp: string;
  }[];
}

export interface ManagedUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Exclude<UserRole, "GUEST">;
  emailVerified: boolean;
  isActive: boolean;
  ordersCount: number;
  joinedAt: string;
}

export interface AuditLogEntry {
  id: string;
  actor: string;
  actorRole: "ADMIN" | "MANAGER";
  action: string;
  entity: string;
  entityId: string;
  meta: string;
  createdAt: string;
}
