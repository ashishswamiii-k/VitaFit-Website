# VitaFit 3.0 — Offline-First Indian Herbal Wellness E-Commerce Platform

**“In Every Sip!” | Wellness rooted in tradition, designed for today.**

VitaFit 3.0 is a full-stack, **100% offline-first** localhost web application built for **VitaFit** (Est. 2023). It pairs an editorial botanical storefront and interactive brewing demonstration with a local Node.js + Express + Prisma + SQLite backend, local authentication, file storage, simulated checkout, customer dashboard, administrator console, and local database backup/restore.

> **Offline Guarantee:** After `npm install`, this platform runs completely offline on `localhost` with zero cloud databases, zero CDN fonts, zero external scripts, and zero live payment gateways.

---

## Architecture Overview

- **Frontend (`client/`, `http://localhost:5173`)**: React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Framer Motion, GSAP ScrollTrigger, Lucide React, local `@fontsource/cormorant-garamond` & `@fontsource/plus-jakarta-sans` fonts, and custom botanical SVG illustrations.
- **Backend (`server/`, `http://localhost:5000`)**: Node.js, Express 5, TypeScript, Zod validation, bcryptjs password hashing, SQLite-backed sessions, Multer local uploads, Helmet, CORS, and rate limiting.
- **Database (`database/vitafit.db`)**: SQLite managed via Prisma ORM across 28+ relational models (`User`, `Role`, `Session`, `Product`, `ProductVariant`, `ProductImage`, `Ingredient`, `ProductIngredient`, `Inventory`, `InventoryTransaction`, `Address`, `Cart`, `CartItem`, `Wishlist`, `Order`, `OrderItem`, `Payment`, `Shipment`, `Coupon`, `Review`, `Feedback`, `FeedbackAttachment`, `Enquiry`, `Waitlist`, `Notification`, `JournalPost`, `WebsiteSetting`, `AuditLog`).

---

## Quick Start (Windows / VS Code)

### 1. Install Dependencies (Online once)
```bash
npm install
```

### 2. Initialize Local SQLite Database & Seed Data
```bash
npm run setup
```
This creates `.env` (from `.env.example`), prepares `database/`, `backups/`, and `storage/`, pushes the Prisma schema to SQLite, and seeds:
- Actual **VitaFit Shwas** (Formula 1 — 14 reference ingredients) and **VitaFit Aarogya** (Formula 2 — 8 proposed ingredients) strictly in `development_stage` with purchasing disabled.
- Clearly labeled **Demonstration Records** (`VitaFit Shwas — Demonstration Pack`, `VitaFit Aarogya — Demonstration Pack`) and demo coupon `VITAFITDEMO10` for testing offline cart & simulated checkout.
- Seeded local accounts for development testing:
  - **Admin**: `admin@vitafit.local` / `VitaFitAdmin!2026`
  - **Demo Customer**: `demo-customer@vitafit.local` / `CustomerDemo!2026`

### 3. Run Locally (Frontend + Backend Together)
```bash
npm run dev
```
- **Storefront**: http://localhost:5173
- **Admin Dashboard**: http://localhost:5173/admin
- **Backend Health API**: http://localhost:5000/api/health

Or double-click **`start-vitafit.bat`** on Windows.

---

## Available Scripts

| Command | Purpose |
| :--- | :--- |
| `npm run setup` | Initialize `.env`, directories, Prisma SQLite schema, and seed data |
| `npm run dev` | Start both Express backend (`127.0.0.1:5000`) and Vite frontend (`127.0.0.1:5173`) |
| `npm run build` | Compile TypeScript backend and Vite production frontend bundle |
| `npm run test` | Run Vitest unit and Supertest + SQLite API integration tests |
| `npm run typecheck` | Run strict TypeScript checks across `server` and `client` |
| `npm run lint` | Run ESLint across `client/src` and `server/src` |
| `npm run backup` | Create a timestamped SQLite database backup in `backups/` |

---

## Documentation

- [Future Production Deployment Migration Guide](docs/FUTURE_DEPLOYMENT_MIGRATION.md)
- [Missing Assets & Pending Business Decisions](docs/MISSING_ASSETS_AND_DECISIONS.md)
- Original team briefing handbook preserved at `docs/VitaFit-Team-Briefing-Handbook.pdf`.
- Original v1/v2 codebase preserved on git branch `v1-backup` (`master`).
