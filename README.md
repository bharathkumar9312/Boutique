# Your Shop Name — Complete Boutique E-Commerce Management System

A production-oriented, full-stack luxury boutique e-commerce platform with a separate SEO-first **Next.js App Router** storefront and a secure **Express.js + TypeScript + PostgreSQL (Prisma)** backend API & Admin Dashboard.

---

## 1. System Architecture

- **Frontend (`frontend/`)**: Next.js App Router, React, TypeScript, Tailwind CSS, React Hook Form + Zod, TanStack Query, Next.js Image Optimization, Server Components by default, Client Components only for interactive flows (auth, variant selection, cart, checkout, admin forms).
- **Backend (`backend/`)**: Node.js, Express.js, TypeScript REST API (`/api/v1/*`) with modular `controllers -> services -> routes -> validators`, Zod request validation, JWT access tokens + HTTP-only rotating refresh tokens, RBAC (`CUSTOMER`, `ADMIN`, `SUPER_ADMIN`, `STAFF`), Helmet, CORS allowlist, rate limiting, and atomic Prisma transactions.
- **Database**: PostgreSQL with Prisma ORM, normalized schema, `Decimal(10, 2)` currency columns, foreign keys, indexes, and transactional inventory/order processing.
- **Integrations**: Cloudinary (signed/authenticated image uploads, 1–3 images/product), Razorpay integration-ready payment architecture (`DEMO` & `RAZORPAY` providers strictly separated), WhatsApp enquiry links, Instagram profile links, Google Maps, GA4 & Google Search Console readiness.

---

## 2. Database ER Diagram

```mermaid
erDiagram
    Role ||--o{ User : has
    User ||--o{ RefreshToken : owns
    User ||--o{ PasswordResetToken : requests
    User ||--o{ Address : saves
    User ||--o| Cart : owns
    User ||--o{ Order : places
    User ||--o{ OrderStatusHistory : updates
    User ||--o{ InventoryMovement : performs

    Category ||--o{ Product : contains
    Product ||--o{ ProductImage : has
    Product ||--o{ ProductVariant : has
    Product ||--o{ CollectionProduct : belongs_to
    Collection ||--o{ CollectionProduct : groups

    Cart ||--o{ CartItem : contains
    Product ||--o{ CartItem : referenced_in
    ProductVariant ||--o{ CartItem : selected_in

    Order ||--o{ OrderItem : contains
    Order ||--o{ OrderStatusHistory : tracks
    Order ||--o{ Payment : paid_via
    Order ||--o{ StockReservation : reserves

    Product ||--o{ OrderItem : snapshot_of
    ProductVariant ||--o{ OrderItem : variant_of
    ProductVariant ||--o{ InventoryMovement : logs
    ProductVariant ||--o{ StockReservation : locks
```

---

## 3. Project Folder Structure

```text
boutique-ecommerce/
  frontend/
    app/
    components/
    features/
    hooks/
    lib/
    services/
    types/
    public/
  backend/
    src/
      config/
      modules/
        auth/
        users/
        addresses/
        products/
        categories/
        collections/
        inventory/
        cart/
        orders/
        tracking/
        payments/
        delivery/
        customers/
        dashboard/
        settings/
        policies/
      middleware/
      utils/
      validators/
      routes/
      app.ts
      server.ts
    prisma/
      schema.prisma
      migrations/
      seed.ts
    tests/
  shared/
    constants/
    types/
  README.md
  .env.example
```

---

## 4. Development & Setup Instructions

### Prerequisites
- Node.js >= 20 LTS
- PostgreSQL >= 15
- Cloudinary account (for live image uploads; development defaults supported)

### Installation
```bash
npm install
cp .env.example backend/.env
```

### Database Migration & Seeding
```bash
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

### Development
```bash
# Terminal 1: Backend API (http://localhost:5000)
npm run dev:backend

# Terminal 2: Frontend Storefront & Admin (http://localhost:3000)
npm run dev:frontend
```

### Testing & Build
```bash
npm run test:backend
npm run build:backend
npm run build:frontend
```

---

## 5. Production Deployment Guide

### Frontend (Vercel or Node.js)
1. Set `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_PAYMENT_MODE` in Vercel environment variables.
2. Root directory: `frontend`. Build command: `npm run build`.

### Backend (Linux VPS + PM2 + Nginx + HTTPS)
1. Provision Ubuntu 24.04 LTS with Node.js 20+, PostgreSQL, and Nginx.
2. Build backend: `npm run build:backend`.
3. Run migrations safely: `npm --workspace=backend run prisma:migrate:deploy`.
4. Start with PM2: `pm2 start backend/dist/server.js --name boutique-api`.
5. Configure Nginx reverse proxy to `127.0.0.1:5000` with Certbot Let's Encrypt TLS.

### PostgreSQL Backup & Restore
```bash
# Backup
pg_dump -U postgres -Fc boutique_db > boutique_backup_$(date +%F).dump

# Restore
pg_restore -U postgres -d boutique_db --clean --if-exists boutique_backup_2026-12-22.dump
```

### Production Security Checklist
- [ ] Replace all `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` with 64-byte random secrets.
- [ ] Set `COOKIE_SECURE=true` and `NODE_ENV=production`.
- [ ] Restrict `CORS_ORIGIN` to the exact production frontend domain.
- [ ] Enable Razorpay live keys and verify webhook secret before switching `PAYMENT_MODE=RAZORPAY`.
- [ ] Rotate default seeded admin password immediately after first login.
