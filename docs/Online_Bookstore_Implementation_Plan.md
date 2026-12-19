# Online Bookstore (Next.js) - Implementation Plan

*Reference site: bookdepot.com | Theme sample: bookly-theme.myshopify.com | Currency: INR (₹)*

## 0. How the Code Agent Should Use This Document

- Work **one phase at a time**, in order. Do not start a phase until the previous phase’s *Definition of Done* is met.
- At the end of each phase: run lint, type-check and tests, then commit with the message `phase-N: <title>`.
- If something is unclear, make the simplest reasonable assumption, write it down in `docs/DECISIONS.md`, and continue.
- Never hard-code secrets. Use `.env` and keep `.env.example` up to date.

## 1. Project Summary (from the uploaded document)

An online book store for the Indian market (also serving international curricula and exams), modelled on BookDepot. Main requirements extracted from the document:

- **Top navigation:** About Us, Browse, New Arrivals, Best Sellers, Contact Us.
- **Search box:** search by ISBN, Title or Author.
- **Book card/details:** image, title, author, publisher, ISBN, edition, price.
- **Account menu:** My Profile, Past Orders, My Lists, My Wishlist, My Tickets (Help Desk).
- **Footer / info pages:** Our Product, Customer Service, About Us, Our Location, Minimums & Discounts, Shipping, FAQs, Privacy & Legal, Terms of Use.
- **Catalogue:** 15 main categories with sub-categories (full tree in Appendix A).
- **Left-hand filters:** Subject, Publisher, Book Format (Paperback, Hardcover, E-book, Audiobook), Language, Price range, Author, Category, Customer Reviews (4 stars and up), Item Condition (New), Discount, Country of Origin.
- **Price buckets:** Under ₹100, ₹100-₹200, ₹200-₹500, ₹500-₹1,000, Over ₹1,000.
- **Extra requirements from you:** JWT authentication and authorization, user dashboard, admin panel, roles, payment gateway.

## 2. Recommended Tech Stack

| Area | Choice | Notes |
|---|---|---|
| Framework | Next.js (App Router) + TypeScript | Server Components for catalogue pages (SEO), Route Handlers for APIs |
| Styling | Tailwind CSS + shadcn/ui | Fast, consistent UI for storefront, dashboard and admin |
| Database | PostgreSQL + Prisma ORM | Good fit for filters, joins and full-text search |
| Auth | JWT using `jose`, `bcrypt` (or `argon2`) | Access token + refresh token in httpOnly cookies |
| Validation | Zod | Shared between forms and API |
| Forms/State | React Hook Form, TanStack Query | |
| Payments | **Razorpay** (primary, INR, UPI, cards, netbanking) | Stripe for international customers (see Phase 5A) |
| Files/Images | Cloudinary or S3 | Book cover images, CSV imports |
| Email | Resend or Nodemailer | Verification, reset password, order emails |
| Testing | Vitest, Playwright | Unit/API and end-to-end |
| Hosting | Vercel + managed Postgres (Neon/Supabase) | Or Docker on any VPS |

## 3. Roles and Permissions Matrix

| Role | Who | Access |
|---|---|---|
| `USER` | Registered customer | Storefront, cart, checkout, own dashboard, own tickets |
| `MANAGER` (optional) | Staff | Manage books, categories, orders, tickets; no user/role management |
| `ADMIN` | Store owner | Everything in the admin panel including users, roles, settings |

| Capability | Guest | USER | MANAGER | ADMIN |
|---|:-:|:-:|:-:|:-:|
| Browse / search books | Yes | Yes | Yes | Yes |
| Cart, wishlist, lists | Cart only | Yes | Yes | Yes |
| Checkout and pay | No | Yes | Yes | Yes |
| View own orders / tickets | No | Yes | Yes | Yes |
| Manage books and categories | No | No | Yes | Yes |
| Manage orders and tickets (all) | No | No | Yes | Yes |
| Manage users and roles | No | No | No | Yes |
| Site settings, discounts, shipping rules | No | No | No | Yes |

## 4. Target Folder Structure

```
/src
  /app
    /(store)            -> home, browse, book/[slug], search, new-arrivals, best-sellers, cart, checkout
    /(info)             -> about-us, contact-us, shipping, minimums-discounts, faqs, privacy, terms, our-location
    /(auth)             -> login, register, forgot-password, reset-password, verify-email
    /dashboard          -> user dashboard (protected: USER+)
    /admin              -> admin panel (protected: ADMIN, MANAGER)
    /api                -> route handlers (auth, books, cart, orders, payments, admin, tickets)
  /components           -> ui, store, dashboard, admin
  /lib                  -> auth (jwt, cookies, rbac), db (prisma), payments, validators, utils
  /middleware.ts        -> route protection + role checks
/prisma                 -> schema.prisma, seed.ts
/docs                   -> DECISIONS.md, API.md
```

## 5. Data Model (Prisma, summary)

- **User**: id, name, email (unique), phone, passwordHash, role (`USER|MANAGER|ADMIN`), emailVerified, isActive, createdAt.
- **RefreshToken**: id, userId, tokenHash, expiresAt, revokedAt, userAgent, ip.
- **Address**: id, userId, name, phone, line1, line2, city, state, pincode, country, isDefault.
- **Category**: id, name, slug, parentId (self relation, 2 levels), sortOrder.
- **Book**: id, slug, title, isbn10, isbn13, author, publisher, edition, language, format (`PAPERBACK|HARDCOVER|EBOOK|AUDIOBOOK`), condition (`NEW`), subject, countryOfOrigin, mrp, price, discountPercent, stock, coverUrl, description, pages, publishedYear, avgRating, ratingCount, isNewArrival, salesCount, isActive.
- **BookCategory**: bookId, categoryId (many-to-many).
- **Review**: id, bookId, userId, rating (1-5), comment, createdAt.
- **Cart / CartItem**: userId, bookId, quantity.
- **Wishlist**: userId, bookId.
- **BookList / BookListItem**: user-named lists (My Lists).
- **Order**: id, orderNumber, userId, status (`PENDING|PAID|PROCESSING|SHIPPED|DELIVERED|CANCELLED|REFUNDED`), subtotal, discount, shipping, tax, total, currency (`INR`), shippingAddress (JSON), createdAt.
- **OrderItem**: orderId, bookId, titleSnapshot, priceSnapshot, quantity.
- **Payment**: id, orderId, provider, providerOrderId, providerPaymentId, signature, amount, status, rawPayload (JSON), createdAt.
- **Ticket / TicketMessage**: Help Desk (subject, status `OPEN|IN_PROGRESS|RESOLVED|CLOSED`, priority, messages).
- **Setting / DiscountRule / ShippingRule**: minimum order value, bulk discounts, shipping charges.
- **AuditLog**: actorId, action, entity, entityId, meta, createdAt.

Add indexes on `isbn10`, `isbn13`, `title`, `author`, `publisher`, `price`, `slug`. Add a Postgres full-text (or trigram) index for search.

---

## PHASE 1 - Project Setup and Foundation

**Goal:** a running Next.js app with tooling, database connection and base layout.

**Tasks**

1. Create Next.js app (TypeScript, App Router, Tailwind, ESLint, `src/` directory).
2. Install and configure shadcn/ui, Zod, Prisma, React Hook Form, TanStack Query.
3. Set up PostgreSQL and `prisma/schema.prisma` (full model from Section 5). Run first migration.
4. Create `.env.example` (DATABASE_URL, JWT_ACCESS_SECRET, JWT_REFRESH_SECRET, RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET, APP_URL, SMTP/Resend keys, CLOUDINARY keys).
5. Build the global layout: header (logo, search bar, nav links, account menu, cart icon), footer (info links), responsive container.
6. Set up Prettier, ESLint rules, Husky pre-commit (optional) and a basic CI workflow.
7. Create a currency helper: `formatINR(amount)` using `Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })`.

**Definition of Done:** `npm run dev` works, DB migrated, header/footer visible on all pages, lint and type-check pass.

---

## PHASE 2 - Authentication (JWT) and Authorization (RBAC)

**Goal:** secure signup/login with roles and protected routes.

**Token design**

- **Access token:** JWT, 15 minutes, payload `{ sub, role, email }`, signed with `JWT_ACCESS_SECRET` (HS256 via `jose`).
- **Refresh token:** random opaque or JWT, 7-30 days, stored **hashed** in `RefreshToken` table, rotated on every refresh, revoked on logout.
- Both sent as **httpOnly, Secure, SameSite=Lax** cookies. Never store tokens in localStorage.

**API endpoints**

- `POST /api/auth/register` - validate with Zod, hash password, create `USER`, send verification email.
- `POST /api/auth/login` - verify password, issue access + refresh cookies. Rate-limit by IP and email.
- `POST /api/auth/refresh` - rotate refresh token, detect reuse (revoke all sessions if reused).
- `POST /api/auth/logout` - revoke refresh token, clear cookies.
- `POST /api/auth/forgot-password` and `POST /api/auth/reset-password` - time-limited single-use token.
- `GET /api/auth/verify-email?token=...`
- `GET /api/auth/me` - current user.

**Authorization**

- `lib/auth/rbac.ts`: `requireAuth()`, `requireRole(['ADMIN'])` helpers for route handlers and server components.
- `middleware.ts`: protect `/dashboard/*` (any logged-in user) and `/admin/*` (`ADMIN`, `MANAGER`). Redirect to `/login?next=...`. Verify JWT in middleware using `jose` (edge-compatible).
- Always re-check role on the server inside each admin API handler. Never trust the UI alone.
- Seed an initial `ADMIN` account from env variables.

**UI:** Login, Register, Forgot/Reset Password, Verify Email pages with validation and error states.

**Definition of Done:** register/login/logout/refresh work; unauthenticated users are redirected; a `USER` gets 403 on `/api/admin/*` and is redirected from `/admin`; tests cover token expiry, rotation and role checks.

---

## PHASE 3 - Catalogue, Categories, Search and Filters (Public Storefront)

**Goal:** customers can browse and find books.

**Tasks**

1. Seed categories from Appendix A (15 parents + children) and ~100 sample books with covers, ISBNs, publishers, prices in ₹.
2. Pages: Home, Browse (`/browse`, `/category/[slug]`), Book details (`/book/[slug]`), New Arrivals, Best Sellers, Search results.
3. **Search box:** one input, searches ISBN (exact, 10 or 13 digits, ignoring hyphens), title and author (partial, case-insensitive). Add debounced suggestions dropdown.
4. **Book card:** cover, title, author, publisher, ISBN, edition, price (with MRP strikethrough and discount %), Add to Cart, Add to Wishlist.
5. **Left filter sidebar** (server-side filtering via URL query params so pages are shareable and SEO-friendly):
   - Subject, Publisher, Book Format, Language, Author, Category
   - Price range buckets (Under ₹100 / ₹100-200 / ₹200-500 / ₹500-1,000 / Over ₹1,000)
   - Customer reviews (4 stars and up)
   - Item condition (New), Discount, Country of origin
   - Facet counts next to each option, Clear all, mobile drawer version.
6. Sorting (relevance, price low-high, price high-low, newest, best selling, rating) and pagination.
7. API: `GET /api/books` with query params, `GET /api/books/[slug]`, `GET /api/filters` (facet values).
8. Book details page: all fields, description, reviews list, related books, breadcrumb.

**Definition of Done:** every filter and sort works with combinations, search by ISBN/title/author returns correct results, pages load fast (paginated, indexed queries).

---

## PHASE 4 - Cart, Wishlist and My Lists

**Tasks**

1. Cart for guests (cookie/localStorage) that merges into the user cart after login.
2. Cart API and UI: add, update quantity, remove, stock validation, price recalculation on server.
3. Wishlist: toggle heart on cards; wishlist page in the dashboard.
4. My Lists: create/rename/delete named lists, add/remove books.
5. Order summary logic: subtotal, discounts (from `DiscountRule`, e.g. Minimums and Discounts page), shipping (from `ShippingRule`), tax (GST if applicable).

**Definition of Done:** cart totals are always computed server-side; guest cart merges on login; wishlist and lists persist per user.

---

## PHASE 5 - Checkout and Payment Gateway (Razorpay)

**Goal:** secure online payment with reliable order status.

**Flow**

1. Checkout page (login required): select or add address, review items, apply shipping and discount, choose payment method.
2. `POST /api/checkout` - validate cart and stock, create `Order` (status `PENDING`), create Razorpay order (`amount` in paise, `currency: INR`, `receipt: orderNumber`), save `Payment` row, return `providerOrderId`.
3. Open Razorpay Checkout on the client with the returned order id.
4. `POST /api/payments/verify` - verify HMAC SHA256 signature (`order_id|payment_id`) with `RAZORPAY_KEY_SECRET`; on success mark `Payment` and `Order` as `PAID`, reduce stock, clear cart, send confirmation email.
5. `POST /api/payments/webhook` - verify `X-Razorpay-Signature` with the webhook secret; handle `payment.captured`, `payment.failed`, `refund.processed`. Make handlers **idempotent**.
6. Cash on Delivery (optional toggle in settings).
7. Order success and failure pages; retry payment for `PENDING` orders.
8. Refunds: admin can trigger a refund from the admin panel (full or partial).

**Security rules**

- Never trust amounts from the client; compute from DB.
- Never expose the Razorpay secret to the browser.
- Store provider ids and payloads for audit, but never card data.
- Use a database transaction for stock reduction and order status change.

**Definition of Done:** test-mode payment succeeds end to end, failed/cancelled payments leave the order `PENDING`/`CANCELLED`, webhook replay does not double-process, signature tampering is rejected (tests included).

---

## PHASE 5A - National and International Payments (Multi-Currency)

**Goal:** accept payments from customers in India (INR) and abroad (USD, EUR, GBP and others) through a provider-agnostic payment layer. Run this phase right after Phase 5 and before Phase 6. Estimate: 4-6 days.

**Provider strategy**

| Customer | Currency | Provider | Methods |
|---|---|---|---|
| India (shipping or billing country = IN) | INR | Razorpay | UPI, cards, netbanking, wallets, EMI |
| Outside India | USD, EUR, GBP, AED, others (admin-configurable) | Stripe (primary) | International cards, Apple Pay, Google Pay, 3-D Secure |
| Outside India (optional fallback) | USD | PayPal or Razorpay International | PayPal balance and cards |

Before coding, confirm with each provider that international payments are enabled for your business account and which countries and currencies your account can accept. Availability depends on your business registration and provider approval.

**Payment abstraction layer**

1. Create `lib/payments/types.ts` with a `PaymentProvider` interface: `createPayment(order)`, `verifyPayment(payload)`, `handleWebhook(req)`, `refund(payment, amount)`.
2. Implement `RazorpayProvider` (move the Phase 5 logic here) and `StripeProvider`. Add `PayPalProvider` only if you choose the fallback.
3. Add a `getProviderForOrder(order)` router that picks the provider from the billing/shipping country and the admin routing settings. The customer cannot choose a provider that does not fit their country.
4. Extend the `Payment.provider` enum: `RAZORPAY | STRIPE | PAYPAL | COD`. Keep one webhook route per provider: `/api/payments/webhook/razorpay` and `/api/payments/webhook/stripe`.

**Stripe integration**

1. Use Stripe Checkout (hosted page) or Payment Element so card data never touches your server.
2. `POST /api/checkout` creates the order, then a Stripe Checkout Session with `currency`, `unit_amount` in the smallest currency unit, `metadata.orderId`, success and cancel URLs.
3. Webhook `/api/payments/webhook/stripe`: read the raw body (`await req.text()`), verify with `stripe.webhooks.constructEvent` and `STRIPE_WEBHOOK_SECRET`. Handle `checkout.session.completed`, `checkout.session.expired`, `payment_intent.payment_failed` and `charge.refunded`. Handlers must be idempotent (store the Stripe event id and skip repeats).
4. Support refunds (full and partial) from the admin panel through the provider interface.

**Multi-currency pricing**

1. Store every book price in INR (base currency). Add `ExchangeRate(currency, rate, source, fetchedAt)` and refresh it daily with a scheduled job from an exchange-rate API.
2. Admin settings: enabled currencies, a conversion markup percentage, rounding rule (for example round up to .99), and optional fixed per-book prices for a currency (`BookPrice(bookId, currency, amount)`) that override the conversion.
3. Header currency selector (INR default, auto-suggested from the visitor’s country), saved in a cookie. Format with `Intl.NumberFormat` using the right locale. Handle zero-decimal currencies (for example JPY) and three-decimal currencies correctly.
4. Lock the rate at checkout: save `currency`, `exchangeRate`, `totalInCurrency` and `totalInINR` on the `Order`, so refunds and reports use the same numbers.
5. Always compute the final amount on the server. Never accept an amount or currency from the client without re-calculating it.

**International shipping, tax and invoices**

1. Add `ShippingZone` and `ShippingRate` tables (Domestic India, Zone 1, Zone 2, Rest of World) with rates by weight or order value, plus a blocked-countries list. E-books and audiobooks have no shipping charge.
2. Make the address form country-aware (state/province, postal-code validation per country, phone with country code).
3. Tax is configurable: GST for Indian orders; VAT or no tax for export orders, depending on your accountant’s advice. Show the tax line clearly at checkout.
4. Generate invoices in the order currency, with a separate export-invoice template for international orders.
5. Show estimated delivery time and customs/duties notice for international orders on the cart and checkout pages.

**Checkout UI changes**

- Country selector at the start of checkout; the page then shows the matching currency, shipping options and payment methods.
- Clear display of the total in the chosen currency, plus the INR equivalent for reference.
- Friendly messages for declined cards, 3-D Secure failure and expired sessions, with a retry button.

**Admin panel additions (Phase 7 modules)**

- Payments screen shows provider, currency, amount, fees (if available) and status, with filters by provider and currency.
- Settings: enable or disable providers and currencies, edit routing rules, view and override exchange rates, manage shipping zones.
- Reconciliation view that compares your orders against provider payouts and flags mismatches.

**Security and compliance**

- Keep card data out of your servers (hosted fields or hosted checkout only); store only provider ids.
- Enforce Strong Customer Authentication / 3-D Secure through the provider, and use the provider’s fraud tools (for example Stripe Radar).
- Confirm with your accountant or bank what is required for receiving foreign-currency payments (foreign exchange rules, settlement, export documentation) before going live.
- Maintain a sanctions and blocked-country list in the settings.
- New environment variables: `STRIPE_SECRET_KEY`, `STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET`, `EXCHANGE_RATE_API_KEY` (and PayPal keys if used).

**Tests**

- Unit: currency conversion, rounding and minor-unit handling, provider routing by country.
- Integration: Stripe test cards (success, decline, 3-D Secure) using the Stripe CLI to forward webhooks; Razorpay test mode for INR.
- Webhook replay does not double-process; a forged signature is rejected for both providers.
- E2E: an Indian customer pays in INR via Razorpay; a customer from the US or UK pays in USD or GBP via Stripe; both orders show correct totals, invoices and admin records.

**Definition of Done:** national and international test payments succeed end to end, each order stores its currency, rate and provider, refunds work for both providers, and the admin can enable or disable currencies and providers without a deploy.

---

## PHASE 6 - User Dashboard (`/dashboard`, role: USER and above)

**Sections (match the Account menu in the document)**

1. **Overview:** welcome, recent orders, quick stats, open tickets.
2. **My Profile:** edit name, phone, change password, manage addresses, delete account request.
3. **Past Orders:** table with filters (status, date), order details page, invoice download (PDF), track status, cancel (if not shipped), reorder.
4. **My Lists** and **My Wishlist:** manage, move to cart.
5. **My Tickets (Help Desk):** create ticket (subject, category, message, attachment), view thread, reply, status badges.
6. **My Reviews:** list and edit reviews for purchased books.
7. **Sessions/Security:** list active sessions and revoke.

**Definition of Done:** a user can only ever see and modify their own data (tests for access to another user’s order/ticket return 403/404).

---

## PHASE 7 - Admin Panel (`/admin`, roles: ADMIN and MANAGER)

**Layout:** sidebar + topbar, responsive tables with server-side pagination, search and filters.

**Modules**

1. **Dashboard:** revenue, orders today/week/month, new users, low-stock alerts, top sellers, charts.
2. **Books:** list, create, edit, delete/deactivate, image upload, bulk CSV import/export (ISBN, title, author, publisher, edition, price, stock, category...), toggle New Arrival / Best Seller.
3. **Categories:** manage 2-level tree, ordering.
4. **Orders:** list, filters, order detail, update status (processing, shipped with tracking id, delivered), refund, print invoice/packing slip.
5. **Payments:** transaction list, reconcile with Razorpay, failed payments.
6. **Users (ADMIN only):** list, search, view activity, **change role**, activate/deactivate, force password reset. Prevent an admin from removing their own admin role or the last admin.
7. **Tickets:** assign to staff, reply, change status/priority.
8. **Reviews:** moderate/delete.
9. **Discounts and Shipping (ADMIN only):** minimum order amount, bulk discount rules, shipping charges, coupon codes.
10. **Content pages:** edit About Us, FAQs, Shipping, Privacy, Terms, Our Location.
11. **Audit log (ADMIN only):** record every create/update/delete/role change.

**Definition of Done:** `MANAGER` cannot reach Users, Settings or Audit pages (UI hidden **and** API returns 403); all admin writes are validated with Zod and logged.

---

## PHASE 8 - Informational Pages, Contact and Notifications

**Tasks**

1. Pages: About Us (company details and what we do), Our Product, Customer Service, Our Location (address + map embed), Minimums and Discounts, Shipping, FAQs (accordion), Privacy and Legal, Terms of Use.
2. Contact Us form (name, email, message) -> saves to DB, emails admin, spam protection (honeypot or reCAPTCHA).
3. Transactional emails: welcome/verify, password reset, order confirmation, shipped, refund, ticket reply.
4. Newsletter signup (optional).

**Definition of Done:** all footer and header links resolve to real pages; emails are delivered in test environment.

---

## PHASE 9 - Security, Performance, SEO and Quality

**Security checklist**

- Rate limiting on auth, search and checkout endpoints.
- CSRF protection for cookie-based auth (SameSite plus origin check or CSRF token on mutating requests).
- Security headers (CSP, HSTS, X-Frame-Options, Referrer-Policy) in `next.config.js`.
- Input validation (Zod) and output encoding everywhere; use Prisma parameterised queries only.
- Password rules, account lockout after repeated failures, email verification enforced before checkout (configurable).
- Secrets only in env; rotate JWT secrets without downtime (support `kid`).

**Performance and SEO**

- Use ISR/caching for category and home pages; `next/image` for covers; DB indexes verified with `EXPLAIN`.
- Metadata, Open Graph, `sitemap.xml`, `robots.txt`, JSON-LD `Book` and `Product` schema on book pages.
- Accessibility pass (keyboard navigation, alt text, contrast).

**Testing**

- Unit tests: price calculation, JWT utilities, RBAC, signature verification.
- API tests: auth, cart, checkout, admin permissions.
- E2E (Playwright): register -> search -> add to cart -> pay (test mode) -> view order -> admin updates status.

---

## PHASE 10 - Deployment and Handover

1. Production env setup (database, storage, email, Razorpay live keys and webhook URL).
2. CI/CD pipeline (lint, test, build, migrate, deploy).
3. Monitoring and logging (Sentry or similar), database backups.
4. Documentation: `README.md` (setup), `docs/API.md`, `docs/DECISIONS.md`, admin user guide.
5. Go-live checklist: switch Razorpay to live, verify webhook, create real admin, test one real small payment and refund.

---

## Suggested Order and Rough Effort

| Phase | Focus | Estimate |
|---|---|---|
| 1 | Setup and foundation | 1-2 days |
| 2 | JWT auth + RBAC | 3-4 days |
| 3 | Catalogue, search, filters | 5-7 days |
| 4 | Cart, wishlist, lists | 3 days |
| 5 | Checkout and payments | 4-5 days |
| 5A | International payments, multi-currency | 4-6 days |
| 6 | User dashboard | 4-5 days |
| 7 | Admin panel | 7-10 days |
| 8 | Info pages, emails | 2-3 days |
| 9 | Security, SEO, tests | 3-5 days |
| 10 | Deployment | 1-2 days |

## Open Questions to Confirm Before Coding

1. Which international currencies do you want at launch? This plan assumes **INR for India plus USD, EUR and GBP for international customers (Phase 5A)** at launch.
2. Is Razorpay for India plus Stripe for international customers final, or do you prefer PayPal, PayU or Cashfree?
3. Do you need an **E-book / Audiobook** download or streaming feature, or only listings?
4. Do you need a separate **MANAGER/Staff** role, or only USER and ADMIN?
5. Will the book data be uploaded by CSV or entered manually (or fetched from an ISBN API)?
6. Is GST invoicing required?

---

## Appendix A - Category Tree (from your document)

1. **Higher Education and University Books:** Undergraduate (UG) Textbooks, Postgraduate (PG) Textbooks, University Textbooks, Engineering and Technology, Medical and Health Sciences, Business and Management, Commerce and Accounting, Law, Science, Mathematics and Statistics, Computer Science and IT, Arts and Humanities, Social Sciences, Education and Teaching, Architecture and Design, Agriculture and Veterinary Science, Research and Academic Books
2. **School Books and Textbooks:** Primary, Secondary, Higher Secondary, CBSE, ICSE, State Board, NCERT, International Curriculum, GCSE and A-Level, US School Curriculum, Canadian School Curriculum, International Baccalaureate (IB)
3. **Competitive Exams and Entrance Preparation:** UPSC and Civil Services, SSC and Government Exams, Banking Exams, Railway Exams, IIT-JEE, NEET, CAT and MBA Entrance, GATE, UGC NET, SAT, ACT, GRE, GMAT, LSAT, MCAT, IELTS, TOEFL, GCSE and A-Level Preparation, Professional Certification Exams
4. **Professional and Career Development:** Accounting and Finance, Chartered Accountancy (CA), Company Secretary (CS), Cost and Management Accounting, Business Management, Project Management, Human Resources, Marketing and Sales, Banking and Insurance, Law and Legal Practice, Medical and Nursing Practice, Engineering Practice, Computer and IT Certifications, Leadership and Entrepreneurship
5. **Computer Science and Information Technology:** Programming and Coding, Software Development, Artificial Intelligence, Machine Learning, Data Science, Cybersecurity, Cloud Computing, Web Development, Database Management, Computer Networking, Computer Science, Information Technology
6. **Fiction, Novels and Literature:** Fiction, Novels, Romance, Mystery and Detective, Thriller and Suspense, Historical Fiction, Science Fiction, Fantasy, Horror, Classic Literature, Contemporary Literature, Short Stories, Poetry, Drama and Plays, World Literature, Comics/Manga and Graphic Novels
7. **Non-Fiction and General Reading:** Biography and Autobiography, Memoirs, History, Geography, Politics, Philosophy, Psychology, Sociology, Religion and Spirituality, Science and Nature, Travel and Tourism, Culture and Society, General Knowledge
8. **Business, Management and Economics:** Business and Entrepreneurship, Economics, Commerce, Management, Marketing, Finance and Investment, Accounting, Banking, Human Resource Management, International Business, Business Strategy, E-Commerce, Supply Chain Management, Stock Market
9. **Science, Engineering and Mathematics:** Physics, Chemistry, Biology, Biotechnology, Microbiology, Mathematics, Statistics, Civil Engineering, Mechanical Engineering, Electrical Engineering, Electronics Engineering, Chemical Engineering, Aerospace Engineering, Robotics, Environmental Science, Renewable Energy
10. **Medical, Health and Life Sciences:** Medicine, Anatomy and Physiology, Nursing, Pharmacy, Dentistry, Medical Laboratory Science, Public Health, Physiotherapy, Nutrition and Dietetics, Psychology and Mental Health, Healthcare Management, Veterinary Science
11. **Law and Legal Studies:** Constitutional Law, Criminal Law, Civil Law, Corporate and Business Law, International Law, Taxation Law, Intellectual Property Law, Labour and Employment Law, Human Rights Law, Legal Research, Indian Law, US Law, UK Law, Canadian Law
12. **Languages and Communication:** English Language, English Grammar, Hindi Language, French Language, Spanish Language, German Language, Sanskrit, Linguistics, Language Learning, Translation, Communication Skills, Academic Writing, Creative Writing
13. **Self-Help and Personal Development:** Personal Growth, Motivation, Leadership, Time Management, Communication Skills, Emotional Intelligence, Mindfulness, Stress Management, Relationships, Success and Achievement
14. **Art, Design, Architecture and Creativity:** Fine Arts, Drawing and Painting, Photography, Graphic Design, Fashion Design, Interior Design, Architecture, Landscape Architecture, Urban Planning, Crafts and Hobbies, Music, Performing Arts
15. **Lifestyle, Sports and Recreation:** Cooking and Recipes, Food and Nutrition, Family and Parenting, Gardening and Agriculture, Nature and Wildlife, Sports and Fitness, Cricket, Football, Basketball, Tennis, Travel Guides, Outdoor Activities, DIY and Handicrafts

## Appendix B - Filter Reference (left sidebar)

Subject (Accounting, Physics, Marketing, Anatomy...), Publisher (Pearson, McGraw Hill, Oxford, Cambridge, Elsevier...), Book Format (Paperback, Hardcover, E-book, Audiobook), Language (English, Hindi, French...), Price range, Author, Category (Books > Literature and Fiction), Customer Reviews (4 stars and up), Item Condition (New), Discount, Country of Origin.

## Appendix C - Starter Prompt for the Code Agent

> Read this entire document. We are building the project phase by phase. Start with **Phase 1 only**. Follow the tasks and the Definition of Done exactly, use the tech stack in Section 2, record any assumption in `docs/DECISIONS.md`, and stop after Phase 1 for my review. When I say `continue`, move to the next phase.
