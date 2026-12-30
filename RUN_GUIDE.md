# How to Run — Boutique E-Commerce Management System

Complete step-by-step guide to set up PostgreSQL, configure environment variables, run migrations, seed initial data, start both servers, and verify every feature.

---

## 1. Prerequisites

Ensure the following are installed on your machine:
- **Node.js** `>= 20 LTS` (verified on `v26.13.1`)
- **npm** `>= 10` (verified on `11.20.0`)
- **PostgreSQL** `>= 15` (running on `localhost:5432`)

---

## 2. Install Dependencies (Already Done if Cloned Fresh, Run Once)

From the project root (`d:\Bharath\botuique`):

```powershell
npm install
```

---

## 3. Set Up PostgreSQL Database

1. Start the PostgreSQL service (via Windows Services or pgAdmin).
2. Create the database `boutique_db`:

```powershell
psql -U postgres -c "CREATE DATABASE boutique_db;"
```

*(If `psql` is not in your Windows `PATH`, add `C:\Program Files\PostgreSQL\18\bin` to System PATH or create `boutique_db` in pgAdmin.)*

---

## 4. Configure Environment Variables

### Backend (`backend/.env`)
A development `backend/.env` is already created. Verify `DATABASE_URL` matches your PostgreSQL username and password:

```env
NODE_ENV=development
PORT=5000
APP_URL=http://localhost:3000
API_URL=http://localhost:5000
CORS_ORIGIN=http://localhost:3000

DATABASE_URL="postgresql://postgres:YOUR_POSTGRES_PASSWORD@localhost:5432/boutique_db?schema=public"

JWT_ACCESS_SECRET="dev-boutique-access-secret-key-change-in-production-64chars-001"
JWT_REFRESH_SECRET="dev-boutique-refresh-secret-key-change-in-production-64chars-002"
JWT_ACCESS_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"
COOKIE_SECURE=false
COOKIE_DOMAIN=localhost
PASSWORD_RESET_EXPIRES_MINUTES=30

# Optional: Cloudinary for live image uploads
CLOUDINARY_CLOUD_NAME=""
CLOUDINARY_API_KEY=""
CLOUDINARY_API_SECRET=""
CLOUDINARY_UPLOAD_FOLDER="boutique-products"

# Payment Mode: DEMO (default) or RAZORPAY
PAYMENT_MODE=DEMO
RAZORPAY_KEY_ID=""
RAZORPAY_KEY_SECRET=""
RAZORPAY_WEBHOOK_SECRET=""
```

### Frontend (`frontend/.env.local`)
Already configured for local development:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_SITE_NAME="Your Shop Name"
NEXT_PUBLIC_PAYMENT_MODE=DEMO
NEXT_PUBLIC_RAZORPAY_KEY_ID=""
NEXT_PUBLIC_GA_MEASUREMENT_ID=""
NEXT_PUBLIC_GSC_VERIFICATION=""
```

---

## 5. Run Prisma Migrations & Seed Data

From the project root (`d:\Bharath\botuique`):

```powershell
# 1. Generate Prisma Client
npm run prisma:generate

# 2. Apply database schema migration
npm run prisma:migrate -- --name init

# 3. Seed roles, default admin user, settings, policies, and categories
npm run prisma:seed
```

### What `prisma:seed` Creates
- Roles: `CUSTOMER`, `ADMIN`, `SUPER_ADMIN`, `STAFF`
- Default Admin User:
  - **Email:** `admin@bk.example`
  - **Password:** `Admin@123456`
- Default Delivery Settings (`₹99` flat charge, free delivery above `₹1,999`)
- Default Website & SEO Settings
- Default Store Policies (`privacy-policy`, `terms-and-conditions`, `shipping-policy`, `return-and-refund-policy`, `about-us`)
- Initial Categories (`Sarees`, `Kurtis`, `Dresses`, `Accessories`)

---

## 6. Start the Application (Development Mode)

Open **two terminals** in `d:\Bharath\botuique`:

### Terminal 1 — Backend API (`http://localhost:5000`)
```powershell
npm run dev:backend
```
Verify the API is healthy by opening:
`http://localhost:5000/api/v1/health`

### Terminal 2 — Frontend Storefront & Admin (`http://localhost:3000`)
```powershell
npm run dev:frontend
```

---

## 7. Key URLs & Walkthrough

### Customer Storefront
| Feature | URL |
|---|---|
| Home Page | `http://localhost:3000/` |
| Shop (Filters & Pagination) | `http://localhost:3000/shop` |
| Category Page | `http://localhost:3000/categories/sarees` |
| Collections | `http://localhost:3000/collections` |
| Customer Login | `http://localhost:3000/login` |
| Customer Register | `http://localhost:3000/register` |
| Shopping Bag | `http://localhost:3000/cart` |
| Multi-Step Checkout | `http://localhost:3000/checkout` |
| Order Tracking | `http://localhost:3000/track-order` |
| Customer Order History | `http://localhost:3000/account/orders` |
| Sitemap & Robots | `http://localhost:3000/sitemap.xml` / `http://localhost:3000/robots.txt` |

### Admin Dashboard
| Feature | URL |
|---|---|
| Admin Login | `http://localhost:3000/admin/login` |
| Dashboard Overview | `http://localhost:3000/admin/dashboard` |
| Products & Add Product | `http://localhost:3000/admin/products` / `/admin/products/new` |
| Categories & Collections | `http://localhost:3000/admin/categories` / `/admin/collections` |
| Inventory Management | `http://localhost:3000/admin/inventory` |
| Order Management | `http://localhost:3000/admin/orders` |
| Customers & Payments | `http://localhost:3000/admin/customers` / `/admin/payments` |
| Delivery, Website & SEO Settings | `http://localhost:3000/admin/delivery`, `/admin/settings`, `/admin/seo` |
| Policy Editors & Admin Users | `http://localhost:3000/admin/policies/privacy-policy`, `/admin/users` |

---

## 8. Recommended First-Run Verification Flow

1. **Admin Setup**: Go to `http://localhost:3000/admin/login`, sign in with `admin@bk.example` / `Admin@123456`.
2. **Add a Product**: Open **Add Product**, enter product details, add 1–3 image URLs, define size/color variants with stock, and save.
3. **Customer Flow**: Open an incognito window -> `http://localhost:3000/shop` -> click the product -> click **Add to Bag** (redirects to `/login` with message) -> register a customer account -> automatically redirected back -> add to bag.
4. **Demo Checkout**: Go to `/cart` -> **Proceed to Checkout** -> fill customer info & delivery address -> **Simulate Payment Success** -> receive `ORD-YYYY-XXXXXX` and `BQ-YYYY-XXXXXX`.
5. **Verify Stock & Tracking**: Track the order at `/track-order`, and verify in `/admin/orders` and `/admin/inventory` that stock decreased transactionally.

---

## 9. Build & Test Commands

```powershell
# Run backend unit tests
npm run test:backend

# Build backend TypeScript
npm run build:backend

# Build frontend Next.js production bundle
npm run build:frontend
```

---

## 10. Production Startup Commands

```powershell
# Build both apps
npm run build:backend
npm run build:frontend

# Apply migrations safely in production
npm --workspace=backend run prisma:migrate:deploy

# Start backend & frontend
npm --workspace=backend run start
npm --workspace=frontend run start
```

---

## 11. Share Over Internet Without Deploying (Cloudflare Tunnel)

> **Important:** Quick Tunnels (`trycloudflare.com`) generate a **new random URL every time** you close and restart `cloudflared`. Keep both tunnel terminals open while sharing. For a permanent URL, use a Named Cloudflare Tunnel or deploy to a VPS.

1. Start **Backend Tunnel** (Terminal A):
   ```powershell
   npx cloudflared tunnel --url http://127.0.0.1:5000
   ```
   Copy the generated `https://xxxx.trycloudflare.com` URL.

2. Start **Frontend Tunnel** (Terminal B):
   ```powershell
   npx cloudflared tunnel --url http://127.0.0.1:3000
   ```
   Copy the generated `https://yyyy.trycloudflare.com` URL.

3. Update `frontend/.env.local`:
   ```env
   NEXT_PUBLIC_API_URL=https://xxxx.trycloudflare.com/api/v1
   NEXT_PUBLIC_SITE_URL=https://yyyy.trycloudflare.com
   ```

4. Update `backend/.env`:
   ```env
   CORS_ORIGIN=https://yyyy.trycloudflare.com,http://localhost:3000
   APP_URL=https://yyyy.trycloudflare.com
   ```

5. Restart `npm run dev:backend` and `npm run dev:frontend`.
   - Share **Storefront**: `https://yyyy.trycloudflare.com`
   - Share **Admin Login**: `https://yyyy.trycloudflare.com/admin/login`
