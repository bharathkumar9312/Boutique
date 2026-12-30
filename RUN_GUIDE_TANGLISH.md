# Eppadi Run Pannanum — Boutique E-Commerce Management System (Tanglish Guide)

Indha guide-la PostgreSQL setup pannradhu, environment variables set pannradhu, migrations & seed run pannradhu, backend + frontend start pannradhu, ellam step-by-step-aa kuduthurukkom.

---

## 1. Enna Enna Install Aagirukkanum (Prerequisites)

Ungal system-la idhu ellam irukkanum:
- **Node.js** `>= 20 LTS` (ippo `v26.13.1` irukku)
- **npm** `>= 10` (ippo `11.20.0` irukku)
- **PostgreSQL** `>= 15` (`localhost:5432`-la run aaganum)

---

## 2. Dependencies Install Pannradhu

Project root folder (`d:\Bharath\botuique`)-la already install panniyachu. Pudhusa clone panna mattum indha command run pannunga:

```powershell
npm install
```

---

## 3. PostgreSQL Database Create Pannradhu

1. First **PostgreSQL service**-a start pannunga (Windows Services illa pgAdmin vazhiya).
2. `boutique_db` nu oru database create pannunga:

```powershell
psql -U postgres -c "CREATE DATABASE boutique_db;"
```

*(Note: `psql` command work aagalana, `C:\Program Files\PostgreSQL\18\bin` path-a Windows System PATH-la add pannunga, illana pgAdmin open panni direct-aa `boutique_db` create pannikonga.)*

---

## 4. Environment Variables Check Pannradhu

### Backend (`backend/.env`)
Development `backend/.env` already ready-aa irukku. Adhula irukkura `DATABASE_URL`-la ungaloda PostgreSQL username & password correct-aa irukka nu check pannunga:

```env
NODE_ENV=development
PORT=5000
APP_URL=http://localhost:3000
API_URL=http://localhost:5000
CORS_ORIGIN=http://localhost:3000

DATABASE_URL="postgresql://postgres:UNGAL_POSTGRES_PASSWORD@localhost:5432/boutique_db?schema=public"

JWT_ACCESS_SECRET="dev-boutique-access-secret-key-change-in-production-64chars-001"
JWT_REFRESH_SECRET="dev-boutique-refresh-secret-key-change-in-production-64chars-002"
JWT_ACCESS_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"
COOKIE_SECURE=false
COOKIE_DOMAIN=localhost
PASSWORD_RESET_EXPIRES_MINUTES=30

# Optional: Live image upload-ku Cloudinary keys podalam
CLOUDINARY_CLOUD_NAME=""
CLOUDINARY_API_KEY=""
CLOUDINARY_API_SECRET=""
CLOUDINARY_UPLOAD_FOLDER="boutique-products"

# Payment Mode: DEMO (default) illa RAZORPAY
PAYMENT_MODE=DEMO
RAZORPAY_KEY_ID=""
RAZORPAY_KEY_SECRET=""
RAZORPAY_WEBHOOK_SECRET=""
```

### Frontend (`frontend/.env.local`)
Idhu already local development-ku set aagirukku:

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

## 5. Prisma Migrations & Seed Data Run Pannradhu

Project root (`d:\Bharath\botuique`)-la irundhu indha 3 commands-a order-aa run pannunga:

```powershell
# 1. Prisma Client generate pannunga
npm run prisma:generate

# 2. Database tables ellam create panna migration run pannunga
npm run prisma:migrate -- --name init

# 3. Initial admin user, roles, categories, policies ellam seed pannunga
npm run prisma:seed
```

### `prisma:seed` Enna Enna Create Pannum?
- **Roles**: `CUSTOMER`, `ADMIN`, `SUPER_ADMIN`, `STAFF`
- **Default Admin Login**:
  - **Email:** `admin@bk.example`
  - **Password:** `Admin@123456`
- **Delivery Settings**: `₹99` flat delivery charge, `₹1,999`-ku mela free delivery
- **Website & SEO Settings**: Default brand name, contact info, hero text
- **Store Policies**: `privacy-policy`, `terms-and-conditions`, `shipping-policy`, `return-and-refund-policy`, `about-us`
- **Categories**: `Sarees`, `Kurtis`, `Dresses`, `Accessories`

---

## 6. Backend & Frontend Start Pannradhu

`d:\Bharath\botuique`-la **rendu (2) separate terminals** open pannunga:

### Terminal 1 — Backend API (`http://localhost:5000`)
```powershell
npm run dev:backend
```
Backend correct-aa run aagudha nu check panna browser-la open pannunga:
`http://localhost:5000/api/v1/health`

### Terminal 2 — Frontend Storefront & Admin (`http://localhost:3000`)
```powershell
npm run dev:frontend
```

---

## 7. Mukkiyamana URLs (Storefront & Admin)

### Customer Storefront
| Page | URL |
|---|---|
| Home Page | `http://localhost:3000/` |
| Shop (Filters & Pagination) | `http://localhost:3000/shop` |
| Category Page | `http://localhost:3000/categories/sarees` |
| Collections | `http://localhost:3000/collections` |
| Customer Login | `http://localhost:3000/login` |
| Customer Register | `http://localhost:3000/register` |
| Shopping Bag (Cart) | `http://localhost:3000/cart` |
| Checkout | `http://localhost:3000/checkout` |
| Track Order | `http://localhost:3000/track-order` |
| My Orders | `http://localhost:3000/account/orders` |

### Admin Dashboard
| Page | URL |
|---|---|
| Admin Login | `http://localhost:3000/admin/login` |
| Dashboard Overview | `http://localhost:3000/admin/dashboard` |
| Products & Add Product | `http://localhost:3000/admin/products` / `/admin/products/new` |
| Categories & Collections | `http://localhost:3000/admin/categories` / `/admin/collections` |
| Inventory | `http://localhost:3000/admin/inventory` |
| Orders | `http://localhost:3000/admin/orders` |
| Customers & Payments | `http://localhost:3000/admin/customers` / `/admin/payments` |
| Delivery, Website & SEO Settings | `http://localhost:3000/admin/delivery`, `/admin/settings`, `/admin/seo` |
| Policies & Admin Users | `http://localhost:3000/admin/policies/privacy-policy`, `/admin/users` |

---

## 8. First Time Test Flow (Eppadi Check Pannradhu?)

1. **Admin Login**: `http://localhost:3000/admin/login` open panni `admin@bk.example` / `Admin@123456` kuduthu login pannunga.
2. **Product Add Pannunga**: **Add Product** poittu product details, 1–3 image URLs, size/color variants + stock kuduthu save pannunga.
3. **Customer Shopping**: Pudhu incognito tab-la `http://localhost:3000/shop` open panni product click pannunga -> **Add to Bag** click panna `/login`-ku pogum -> pudhusa Register pannunga -> automatic-aa product page-ku return aagum -> bag-la add pannunga.
4. **Demo Checkout**: `/cart` -> **Proceed to Checkout** -> address fill panni **Simulate Payment Success** click pannunga -> ungalukku `ORD-YYYY-XXXXXX` & `BQ-YYYY-XXXXXX` kidaikkum.
5. **Tracking & Stock Check**: `/track-order`-la order status paakalam, adhe neram `/admin/orders` & `/admin/inventory`-la stock automatic-aa reduce aagirukkum.

---

## 9. Build & Test Commands

```powershell
# Backend unit tests run panna
npm run test:backend

# Backend TypeScript build panna
npm run build:backend

# Frontend Next.js production build panna
npm run build:frontend
```

---

## 10. Deploy Pannama Vera Network-la Kaattaradhu (Cloudflare Tunnel Guide)

> **Important:** Free Quick Tunnel (`trycloudflare.com`) close panni marupadiyum start panna **every time pudhu random link** thaan varum (same link stay aagadhu). Same link eppovum venum na Cloudflare Named Tunnel use pannalam illa VPS-la deploy pannalam.

1. **Backend Tunnel** (Terminal A):
   ```powershell
   npx cloudflared tunnel --url http://127.0.0.1:5000
   ```
   Varra `https://xxxx.trycloudflare.com` URL-a copy pannunga.

2. **Frontend Tunnel** (Terminal B):
   ```powershell
   npx cloudflared tunnel --url http://127.0.0.1:3000
   ```
   Varra `https://yyyy.trycloudflare.com` URL-a copy pannunga.

3. `frontend/.env.local`-la update pannunga:
   ```env
   NEXT_PUBLIC_API_URL=https://xxxx.trycloudflare.com/api/v1
   NEXT_PUBLIC_SITE_URL=https://yyyy.trycloudflare.com
   ```

4. `backend/.env`-la update pannunga:
   ```env
   CORS_ORIGIN=https://yyyy.trycloudflare.com,http://localhost:3000
   APP_URL=https://yyyy.trycloudflare.com
   ```

5. `npm run dev:backend` & `npm run dev:frontend` restart pannunga (rendu `cloudflared` terminals open-aa irukkanum):
   - **Storefront**: `https://yyyy.trycloudflare.com`
   - **Admin Login**: `https://yyyy.trycloudflare.com/admin/login`
