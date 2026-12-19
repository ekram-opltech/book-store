# BookVault India — Online Bookstore Platform (Next.js UI Mockup)

A full responsive Next.js (App Router) + TypeScript + Tailwind CSS UI mockup for an Indian & international online bookstore, built from `docs/Online_Bookstore_Implementation_Plan.md`.

## Key Features

- **Responsive Storefront:** Mobile, tablet, and desktop layouts with a 15-category mega-menu, unified ISBN/Title/Author search with live suggestions, New Arrivals, Best Sellers, and Book Detail pages.
- **Catalogue Filtering:** Left-hand filter sidebar (desktop) and slide-out filter drawer (mobile) with facets for Category/Subcategory, Price Buckets (INR), Format (`Paperback`, `Hardcover`, `E-book`, `Audiobook`), Subject, Publisher, Language, Author, Customer Reviews, Condition, Discount, and Country of Origin.
- **Multi-Currency & Dual Payment Flow:** Live currency switcher (`INR`, `USD`, `EUR`, `GBP`, `AED`), slide-over Cart drawer, and country-routed checkout simulating **Razorpay** (India) and **Stripe** (International).
- **Role-Based Portals (RBAC Preview):**
  - **User (`Bhavna Kumari`):** Overview, My Profile & Addresses, Past Orders & Printable Invoices, My Lists, My Wishlist, Help Desk Tickets, My Reviews, and Active Sessions.
  - **Manager (`Anita Gour`):** Dashboard KPIs, Books & CSV Import/Export, Categories, Orders, Tickets, Reviews, and Content Pages (with 403 guard on Admin-only settings).
  - **Admin (`Ekram Khan`):** Full store control including Multi-Currency Payments & Reconciliation, Users & Roles, Discounts/Shipping/FX Settings, and Audit Logs.
- **Informational & Legal Pages:** About Us, Our Product, Customer Service, Our Location, Minimums & Discounts (with interactive bulk calculator), Shipping, FAQs, Privacy & Legal, Terms of Use, and Contact Us.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. Use the **Preview Role** and **Currency** selectors in the top utility bar (or visit `/login`) to switch between `GUEST`, `USER`, `MANAGER`, and `ADMIN`.

## Production Build

```bash
npm run build
npm start
```
