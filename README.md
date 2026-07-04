# Atlas Market

Atlas Market is a multi-vendor e-commerce marketplace for Algeria — a local, "Amazon-style"
platform where independent sellers list products, customers shop and check out with cash on
delivery (COD), and admins moderate sellers and take a commission on sales.

## Stack

- **Next.js 16** (App Router, Server Actions, TypeScript)
- **PostgreSQL** via **Prisma 7** (driver adapter: `@prisma/adapter-pg`)
- **Auth.js (next-auth v5)** — credentials login with role-based sessions (`CUSTOMER`, `SELLER`, `ADMIN`)
- **Tailwind CSS 4**

## Features

- **Customers**: browse/search products by category, product pages with reviews, cart,
  checkout with address book (58 wilayas), order history, COD payment.
- **Sellers**: apply to sell (goes to `PENDING` review), seller dashboard with revenue/commission
  stats, product CRUD, per-item order fulfillment (confirm → prepare → ship → deliver, or cancel
  with automatic stock restock).
- **Admins**: approve/reject/suspend sellers, adjust each seller's commission rate, manage
  categories, view platform-wide orders and GMV/commission revenue.

## Getting started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Database**: point `DATABASE_URL` in `.env` at a Postgres instance (a local one is fine):

   ```bash
   createdb atlas_market
   ```

   Update `.env` accordingly, then run migrations:

   ```bash
   npx prisma migrate dev
   ```

3. **Seed demo data** (categories, an admin, a customer, three approved sellers with products,
   and one pending seller application):

   ```bash
   npx prisma db seed
   ```

   Demo accounts:

   | Role | Email | Password |
   |---|---|---|
   | Admin | `admin@atlasmarket.dz` | `admin1234` |
   | Customer | `client@atlasmarket.dz` | `customer1234` |
   | Seller (approved) | `electro.dz@atlasmarket.dz` | `seller1234` |
   | Seller (approved) | `mode.alger@atlasmarket.dz` | `seller1234` |
   | Seller (approved) | `maison.oran@atlasmarket.dz` | `seller1234` |
   | Seller (pending) | `pending.seller@atlasmarket.dz` | `seller1234` |

4. **Run the app**

   ```bash
   npm run dev
   ```

   Open http://localhost:3000.

## Project notes

- Payments are cash-on-delivery only (`PaymentMethod.COD`) — the common default for Algerian
  e-commerce given limited card penetration. The schema has room to add CIB/Edahabia later.
- Route protection is layered: `src/proxy.ts` does optimistic cookie-based redirects (Next.js 16
  renamed Middleware to Proxy), and every server action / page also re-checks the role and
  resource ownership server-side via `src/lib/authz.ts` — the proxy is not the only line of
  defense.
- Commission rate is captured on each `OrderItem` at order time (`commissionRate`,
  `commissionAmount`), so historical reporting stays accurate even if a seller's rate changes later.
- Prisma 7 requires an explicit driver adapter (no more `datasource.url` + implicit driver) —
  see `src/lib/prisma.ts`.
