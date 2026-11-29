# KOVA — Full-Stack E-Commerce Platform

**KOVA** is a full-stack TypeScript e-commerce web application built around a clean separation between a modern React 19 storefront (`client/`) and an Express 5 MVC REST API (`server/`) backed by **Supabase Postgres**.

Designed with a minimalist Nordic Industrial aesthetic (supporting both **Light** and **Dark** themes), KOVA covers the complete online retail lifecycle: multi-department product browsing, instant keyword search, persistent user authentication, relational shopping bags, order checkout with email notifications, and role-based inventory administration.

---

## Features

- **Storefront & Discovery**
  - Architectural product grid across 12 departments (`Electronics`, `Cameras`, `Laptops`, `Accessories`, `Headphones`, `Home`, `Outdoor`, `Sports`, `Books`, `Clothes/Shoes`, `Beauty/Health`, `Food`).
  - Instant keyword search (with `/` keyboard shortcut) and URL-synced category filters.
  - Custom layout-matched skeleton loaders and SVG spinners (zero external UI component libraries).
- **Flicker-Free Light & Dark Mode**
  - Semantic CSS design tokens in Tailwind CSS v4 paired with a pre-hydration theme script and persisted Zustand state.
- **Authentication & User Accounts**
  - Stateless JWT + `bcryptjs` authentication with automatic Axios bearer-token injection.
  - Validated registration and sign-in forms (`react-hook-form` + `zod`), user profile view, and chronological order history.
- **Relational Shopping Bag & Checkout**
  - Server-persisted shopping carts (`carts` + `cart_items`) with live item counts, quantity controls, and order total calculation.
  - Checkout snapshots product names and unit prices into `orders` + `order_items` so historical receipts remain accurate even if catalog prices change.
  - Optional HTML email notifications (`nodemailer` + `ejs`) on registration and order placement.
- **Admin Inventory Console (`/admin`)**
  - Role-protected (`admin`) dashboard to create, edit, and delete catalog items with client- and server-side Zod validation.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend (`client/`)** | React 19, TypeScript 5.8, Vite 6, Tailwind CSS v4, Zustand v5, React Router v7, React Hook Form, Zod, Axios, Lucide Icons |
| **Backend (`server/`)** | Node.js, Express 5, TypeScript 5.8, `@supabase/supabase-js` v2, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, Zod, Winston, Nodemailer + EJS |
| **Database** | Supabase (PostgreSQL with UUID primary keys, relational foreign keys, indexes, and Row Level Security) |
| **Testing & Tooling** | Vitest, Supertest, GNU Make, Firebase Hosting configuration |

---

## Project Architecture

The repository separates frontend and backend concerns at the root level while following **MVC** (`Models`, `Views`, `Controllers` + `Routers`) on the server:

```text
ecommerce/
├── Makefile                         # Unified developer commands (dev, seed, test, build)
├── firebase.json                    # Static hosting configuration (client/dist)
├── client/                          # Frontend SPA (Vite + React 19 + TypeScript)
│   └── src/
│       ├── Components/              # Feature views (Catalog, Detail, Cart, Auth, Orders, Admin)
│       ├── Shared/                  # Custom Tailwind UI primitives (Button, Modal, Loader, Toast)
│       ├── Store/                   # Modular Zustand v5 stores (Auth, Cart, Products, Theme, Toast)
│       ├── Services/                # Axios instances with dynamic JWT interceptor + API client
│       ├── types/                   # Shared frontend TypeScript interfaces
│       └── utils/                   # Route auth/role guards
└── server/                          # Backend API (Express 5 + Supabase + TypeScript MVC)
    ├── public/views/                # EJS HTML email templates ("V" in MVC)
    ├── supabase/
    │   ├── migrations/              # PostgreSQL relational schema & RLS policies
    │   └── seed.sql                 # 16-item catalog seed across all 12 categories
    ├── src/
    │   ├── config/                  # Validated env config & singleton Supabase client
    │   ├── models/                  # Supabase Postgres queries & DTO serialization ("M" in MVC)
    │   ├── controllers/             # Thin HTTP handlers ("C" in MVC)
    │   ├── routers/                 # Express 5 route definitions
    │   ├── middlewares/             # JWT auth guards, Zod body validation, global error handler
    │   ├── scripts/                 # CLI database seeder (seed.ts)
    │   └── utils/                   # Nodemailer + EJS mailer helper
    └── tests/                       # Vitest + Supertest API integration tests
```

### Database Schema (Supabase Postgres)

- **`users`** — Registered accounts (`id`, `username`, `email`, `password_hash`, `role`, profile metadata).
- **`products`** — Store catalog (`id`, `name`, `description`, `code`, `photo`, `price`, `stock`, `category`).
- **`carts`** & **`cart_items`** — One active cart per user with unique `(cart_id, product_id)` item quantities.
- **`orders`** & **`order_items`** — Completed purchases with snapshotted `product_name` and `unit_price`.

---

## Getting Started

### Prerequisites

- **Node.js** 20+ and **npm**
- A **Supabase** project ([supabase.com](https://supabase.com))

### 1. Install Dependencies

```bash
make install
```

### 2. Initialize Supabase Tables

Open your **Supabase Dashboard → SQL Editor → New query**, paste the contents of [`server/supabase/migrations/001_initial_schema.sql`](server/supabase/migrations/001_initial_schema.sql), and click **Run**.

### 3. Configure Environment Variables

Create `server/.env` from [`server/.env.example`](server/.env.example):

```bash
cp server/.env.example server/.env
```

```env
PORT=8080
WEB=http://localhost:5173

SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
SUPABASE_SECRET_KEY=sb_secret_...
SUPABASE_JWKS_URL=

JWT_SECRET=replace-with-a-strong-random-secret

# Optional: Gmail credentials for welcome & order emails
EMAIL=
EMAILPASS=
```

Create `client/.env` from [`client/.env.example`](client/.env.example):

```bash
cp client/.env.example client/.env
```

```env
VITE_API_URL=http://localhost:8080
```

### 4. Seed Sample Products & Start Development Servers

```bash
# Insert 16 sample products across all 12 categories
make seed

# Start both backend (:8080) and frontend (:5173) together
make dev
```

Open **http://localhost:5173** in your browser.

> **Testing Admin Features (`/admin`)**: After creating an account at `/signup`, promote your user in the Supabase SQL Editor and sign back in:
> ```sql
> update public.users set role = 'admin' where username = 'your_username';
> ```

---

## Make Commands Reference

| Command | Description |
| :--- | :--- |
| `make help` | List all available Make targets |
| `make install` | Install npm dependencies in both `server/` and `client/` |
| `make dev` | Run backend (`:8080`) and frontend (`:5173`) concurrently |
| `make client` | Run only the Vite frontend (`:5173`) |
| `make server` | Run only the Express backend (`:8080`) |
| `make seed` | Populate Supabase `products` with sample catalog items |
| `make test` | Run all unit + E2E tests across `server/` and `client/` |
| `make test-unit` | Run Vitest unit tests (`server/` + `client/`) |
| `make test-e2e` | Run Supertest API E2E + Playwright Chrome browser E2E tests |
| `make typecheck` | Run strict TypeScript checks across `client/` and `server/` |
| `make build` | Build production bundles (`client/dist` and `server/dist`) |
| `make clean` | Remove build output directories |

---

## REST API Overview

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/signup` | Public | Register a new user account |
| `POST` | `/login` | Public | Authenticate and receive `{ user, token }` |
| `GET` | `/login/success` | User JWT | Hydrate the currently authenticated user |
| `GET` | `/logout` | Public | End session |
| `GET` | `/products` | Public | List products (supports `?keyword=`, `?category=`, price filters) |
| `GET` | `/products/:id` | Public | Get single product details |
| `POST` | `/products` | Admin JWT | Create a new catalog product |
| `PUT` | `/products/:id` | Admin JWT | Update an existing product |
| `DELETE` | `/products/:id` | Admin JWT | Delete a product from the catalog |
| `GET` | `/cart/:id/products` | User JWT | Fetch (or initialize) user's populated cart |
| `POST` | `/cart/:id/products` | User JWT | Add/increment a product in user's cart |
| `DELETE` | `/cart/:id/products/:id_product` | User JWT | Remove a specific product from cart |
| `DELETE` | `/cart/:id/products` | User JWT | Clear all items from user's cart |
| `POST` | `/orders/:id/shop` | User JWT | Create an order from user's active cart |
| `GET` | `/orders/:id/allOrders` | User JWT | List order history for user |

Legacy API reference: [Postman Documentation](https://documenter.getpostman.com/view/21533137/2s8YerMs3d)

---

```env
PORT=8080
WEB=http://localhost:5173

SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
SUPABASE_SECRET_KEY=sb_secret_...
SUPABASE_JWKS_URL=

JWT_SECRET=replace-with-a-strong-random-secret

# Optional: Gmail credentials for welcome & order emails
EMAIL=
EMAILPASS=
```

Create `client/.env` from [`client/.env.example`](client/.env.example):

```bash
cp client/.env.example client/.env
```

```env
VITE_API_URL=http://localhost:8080
```

### 4. Seed Sample Products & Start Development Servers

```bash
# Insert 16 sample products across all 12 categories
make seed

# Start both backend (:8080) and frontend (:5173) together
make dev
```

Open **http://localhost:5173** in your browser.

> **Testing Admin Features (`/admin`)**: After creating an account at `/signup`, promote your user in the Supabase SQL Editor and sign back in:
> ```sql
> update public.users set role = 'admin' where username = 'your_username';
> ```

---

## Make Commands Reference

| Command | Description |
| :--- | :--- |
| `make help` | List all available Make targets |
| `make install` | Install npm dependencies in both `server/` and `client/` |
| `make dev` | Run backend (`:8080`) and frontend (`:5173`) concurrently |
| `make client` | Run only the Vite frontend (`:5173`) |
| `make server` | Run only the Express backend (`:8080`) |
| `make seed` | Populate Supabase `products` with sample catalog items |
| `make test` | Run all unit + E2E tests across `server/` and `client/` |
| `make test-unit` | Run Vitest unit tests (`server/` + `client/`) |
| `make test-e2e` | Run Supertest API E2E + Playwright Chrome browser E2E tests |
| `make typecheck` | Run strict TypeScript checks across `client/` and `server/` |
| `make build` | Build production bundles (`client/dist` and `server/dist`) |
| `make clean` | Remove build output directories |

---

## REST API Overview

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/signup` | Public | Register a new user account |
| `POST` | `/login` | Public | Authenticate and receive `{ user, token }` |
| `GET` | `/login/success` | User JWT | Hydrate the currently authenticated user |
| `GET` | `/logout` | Public | End session |
| `GET` | `/products` | Public | List products (supports `?keyword=`, `?category=`, price filters) |
| `GET` | `/products/:id` | Public | Get single product details |
| `POST` | `/products` | Admin JWT | Create a new catalog product |
| `PUT` | `/products/:id` | Admin JWT | Update an existing product |
| `DELETE` | `/products/:id` | Admin JWT | Delete a product from the catalog |
| `GET` | `/cart/:id/products` | User JWT | Fetch (or initialize) user's populated cart |
| `POST` | `/cart/:id/products` | User JWT | Add/increment a product in user's cart |
| `DELETE` | `/cart/:id/products/:id_product` | User JWT | Remove a specific product from cart |
| `DELETE` | `/cart/:id/products` | User JWT | Clear all items from user's cart |
| `POST` | `/orders/:id/shop` | User JWT | Create an order from user's active cart |
| `GET` | `/orders/:id/allOrders` | User JWT | List order history for user |

Legacy API reference: [Postman Documentation](https://documenter.getpostman.com/view/21533137/2s8YerMs3d)

---

## Author

- **GitHub**: [Peladno](https://github.com/peladno)
- **LinkedIn**: [Javier Perez](https://www.linkedin.com/in/javier-perez-u/)
- **Portfolio**: [portfoliojavierperez.web.app](https://portfoliojavierperez.web.app/)
