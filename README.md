# 🌱 FreshFarm Orbit

**Fresh from Farm. Transparent by Nature.**

An AI-powered Farmer-to-Customer marketplace that connects verified farmers directly
with customers — cutting out unnecessary middlemen, improving farmer income, and giving
customers full transparency about where their food comes from (cultivation → harvest →
expiry → storage → origin).

This repository contains the **complete full-stack application**:

```
freshfarm-orbit/
├── backend/     Spring Boot 3.4 + Spring AI + Spring Security (JWT) + JPA/Hibernate + MySQL
├── frontend/    React (Vite) SPA — customer, farmer & admin dashboards
└── database/    Reference SQL schema + seed notes
```

---

## ✨ Core Features

- **Three roles**: Admin, Farmer, Customer — each with a dedicated dashboard and JWT-secured, role-based APIs
- **Farmer verification workflow**: PENDING → VERIFIED / REJECTED / SUSPENDED, only verified farmers can sell
- **Product traceability**: cultivation date, harvest date, expiry date, storage method, farming method, origin
- **Automatic freshness calculation**: FRESH / FRESHNESS_WARNING / EXPIRING_SOON / EXPIRED, derived from harvest & expiry dates
- **Images stored in MySQL as Base64 text** (`LONGTEXT` column), returned to React as `data:` URLs (reusable `ProductImage` entity for products, farmer & customer profile photos; seeded products ship with Base64 SVG illustrations)
- **Nearby farmer discovery** using Haversine-formula distance calculation on lat/lng
- **Direct farmer↔customer chat** — persisted in MySQL, live-updating in the UI (4-second polling)
- **FreshFarm AI assistant** — built with **Spring AI** (`ChatClient` + OpenAI), grounded in live marketplace data, API key never exposed to the frontend
- **Full marketplace flow**: search/filter/sort, cart, wishlist, checkout, order lifecycle (PENDING → CONFIRMED → PROCESSING → SHIPPED → DELIVERED / CANCELLED) with automatic stock management
- **Reviews & ratings**, **product reporting/moderation**, **notifications**, **admin analytics dashboards with charts (Recharts)**
- **Realistic seed data** loaded automatically on first run (admin, 2 verified + 1 pending farmer, 2 customers, 8 categories, 6 products, a sample order & review)

---

## 🚀 Quick Start

### Prerequisites
- Java 17+
- Maven 3.8+
- MySQL 8+
- Node.js 18+ and npm

### 1. Database
> Upgrading from an older copy? The image column changed (`image_data` → `image_base64`). Run `DROP DATABASE freshfarm_orbit;` once and let the app recreate and reseed it.

No manual setup required — the backend will auto-create the `freshfarm_orbit` database and
all tables via Hibernate on first run (`spring.jpa.hibernate.ddl-auto=update`). A reference
`database/schema.sql` is included if you prefer to inspect or run it manually.

### 2. Backend
```bash
cd backend
# set your MySQL credentials (defaults to root/root on localhost:3306)
export DB_USERNAME=root
export DB_PASSWORD=your_password

# optional: enable FreshFarm AI by pointing at an OpenAI-compatible endpoint
export AI_ENABLED=true
export AI_API_KEY=sk-...
export AI_BASE_URL=https://api.openai.com
export AI_MODEL=gpt-4o-mini

mvn spring-boot:run
```
The API starts on `http://localhost:8081/api`. Demo data is seeded automatically the first
time it connects to an empty database — watch the console for the printed demo login credentials.

> **Note on the AI assistant:** if `AI_ENABLED` is left `false` (the default), FreshFarm AI
> still works using a graceful fallback that answers directly from live marketplace data,
> so the feature is fully demoable without any external API key.

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```
The app starts on `http://localhost:5173` and proxies `/api` calls to the backend.

### 4. Demo Logins
| Role     | Email                              | Password     |
|----------|-------------------------------------|--------------|
| Admin    | admin@freshfarmorbit.com            | Admin@123    |
| Farmer   | ramesh.farmer@freshfarmorbit.com    | Farmer@123   | (VERIFIED)
| Farmer   | lakshmi.farmer@freshfarmorbit.com   | Farmer@123   | (VERIFIED)
| Farmer   | suresh.farmer@freshfarmorbit.com    | Farmer@123   | (PENDING — try approving it as admin!)
| Customer | anjali@example.com                  | Customer@123 |
| Customer | vikram@example.com                  | Customer@123 |

---

## 🏗️ Architecture

**Backend** — layered architecture: `Controller → Service → Repository → Entity`, with
DTOs for all API responses, centralized exception handling (`GlobalExceptionHandler`),
Spring Security + JWT for stateless auth, and role-based endpoint protection
(`/admin/**`, `/farmer/**`, `/customer/**`). Farmers/customers can only ever act on their
own resources — the authenticated user's profile is always resolved server-side, never
trusted from client-supplied IDs.

**Frontend** — component-based React app: `pages/` (customer-facing), `admin/` and
`farmer/` (role dashboards), reusable `components/`, `context/` (Auth, Cart, Notifications),
`services/` (Axios API layer), `utils/` (formatting, freshness/verification badge config).

**Database** — normalized MySQL schema via JPA/Hibernate: `users` → `farmer_profiles` /
`customer_profiles` (1:1), `products` → `product_images` (1:many, BLOB storage),
`orders` → `order_items`, `conversations` → `chat_messages`, plus `reviews`,
`notifications`, `product_reports`, `cart_items`, `wishlist_items`.

**Image storage** — a single reusable `ProductImage` entity stores each image as a **Base64 string in a MySQL `LONGTEXT` column** (plus content type and filename). `ImageServiceImpl` encodes uploads on the way in and returns `data:<type>;base64,...` URLs in the JSON DTOs; `/api/images/{id}` decodes and streams the bytes if a plain `<img src>` URL is preferred. Uploads are limited to 5 MB (JPG/PNG/WEBP).

**AI integration** — `AIServiceImpl` uses **Spring AI's `ChatClient`** (`spring-ai-starter-model-openai`). The key lives in `spring.ai.openai.api-key` / `AI_API_KEY` on the server only. Before each call it retrieves matching live products (price, farmer, harvest/expiry, freshness, stock) and passes them as grounding context. With `AI_ENABLED=false`, no key, or a provider error, it answers from the same marketplace data, so the assistant never breaks.

---

## 📁 What's Included vs. What You'd Extend

This is a demo-ready, functionally complete MVP covering all major modules from the
spec (auth, roles, verification, product/image management, marketplace search & filters,
cart/wishlist/checkout, order lifecycle with stock management, freshness/traceability,
nearby discovery, chat, AI assistant, reviews, notifications, reporting, admin analytics).

For a production deployment you'd want to additionally add: refresh tokens, email/SMS
verification, a real payment gateway, pagination polish on a couple of admin list views,
integration/unit tests, and infrastructure (Docker, CI/CD, prod-grade secrets management).

---

## 🔒 Security Notes

- Passwords are BCrypt-hashed; JWT secret, DB credentials and AI API key are read from
  environment variables / `application.properties`, never hard-coded or sent to the client.
- All product/farmer/customer mutation endpoints resolve the acting profile from the
  authenticated JWT — a farmer can never modify another farmer's products, and a customer
  can never view another customer's cart/orders.
- CORS is restricted to the configured frontend origin (`app.cors.allowed-origins`).

---

## v3 changes

**Theme** - formal forest-green design system (pill nav, frosted glass panels, lime CTA, serif-italic accent). Drop a photo at `frontend/public/hero.jpg` to replace the CSS-drawn hero field.

**Camera-only product photos** - `CameraCapture.jsx` uses `getUserMedia` (no file picker), waits for GPS, burns time + coordinates into the image and sends it with a single-use server token (`GET /farmer/capture-token`, `POST /farmer/products/{id}/captured-images`). Server checks (`CaptureVerifier`): token valid/fresh/unused, capture time within 15 min, GPS present, real JPEG, SHA-256 never used before, flags captures >50 km from the registered farm. The old gallery upload endpoint is disabled. Camera needs HTTPS (or localhost).

**AI price comparison** - `PriceInsightService` compares a price with other farmers on the platform (real data) and an OpenAI market-range estimate (needs `AI_ENABLED=true` + key; otherwise platform-only). Endpoints: `GET /products/{id}/price-insight`, `POST /farmer/ai/price-check`.

**Grouped catalogue** - `GET /products/groups` and `/products/groups/{key}`: one "Tomato" card, open it to see every farmer's tomatoes. `DemoCatalogSeeder` adds 4 demo farmers selling Tomato / Onion / Rice.

**Notifications** - `/notifications` endpoints, navbar bell with unread badge, toast on new items, full page.

**Chat** - dedicated `/chat` and `/farmer/chat` sections with unread counts, read receipts and search. Fixed: any logged-in user could read any conversation.


---

## Environment variables (.env)

- `backend/.env` (copy from `backend/.env.example`) is read automatically on startup. Run the backend from the `backend/` folder. Put your `AI_API_KEY` there and keep `AI_ENABLED=true`.
- `frontend/.env` holds `VITE_API_BASE_URL`. Restart `npm run dev` after changing it.
- `.env` files are git-ignored. Never commit real keys.

## v3.1 fixes

- `AIChat.jsx` now shows the real HTTP status/message instead of a generic error.
- `ProductServiceImpl.getProductGroups` runs in its own transaction (`REQUIRES_NEW`) so a catalogue error can no longer make `/customer/ai/chat` return 500.

## v3.4 hardening pass

**Auth / sessions**
- Missing, expired or invalid tokens now return **401** (they used to return 403), and the frontend logs the user out and opens the login page. Expired tokens are also dropped at page load. Changing `JWT_SECRET` invalidates every existing login, so log in again after changing it.
- Deactivated users lose access immediately (previously their token kept working). Logging in with a deactivated account now shows a clear message instead of a generic 500.
- `/auth/change-password` now requires a login. WebSocket origins follow `CORS_ORIGINS` instead of `*`.

**Orders / stock**
- `GET /customer/orders/{id}` only returns the caller's own orders.
- Cancelling twice no longer restores stock twice; farmer cancellations restore stock; order status can only move forward one step (or to CANCELLED before shipping).
- Product rows are locked while ordering, so two checkouts cannot oversell. Expired/inactive products cannot be added to the cart or ordered.
- Reviews are only allowed once the order is delivered. Admin dashboard now shows real reported-product and wishlist counts.

**Listings**
- Removed products no longer appear on a farmer's public page or product URL; the public farmer page shows active listings only.

**Errors / AI chat**
- Unexpected backend errors are now logged with a stack trace. Database constraint errors return 409, malformed requests 400.
- The AI assistant falls back to marketplace answers if building its context fails, and the chat shows a clear message for expired sessions or an unreachable backend.
