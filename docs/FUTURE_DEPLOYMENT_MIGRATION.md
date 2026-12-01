# VitaFit 3.0 — Future Production Deployment Migration Guide

This application is intentionally engineered **offline-first** on localhost (`SQLite` + `Express` + `React/Vite`). When VitaFit completes safety, stability, and regulatory clearances and is ready for cloud deployment, migrate each decoupled layer below without redesigning the application.

## 1. Database: SQLite → PostgreSQL
- In `server/prisma/schema.prisma`, change `provider = "sqlite"` to `provider = "postgresql"`.
- Update `DATABASE_URL` in `.env` to your managed PostgreSQL connection string (e.g., Neon, RDS, Railway, Supabase Postgres).
- Run `npx prisma migrate deploy --schema=server/prisma/schema.prisma`.
- Monetary values are already stored in integer paise (`pricePaise`, `totalPaise`), ensuring exact currency math in PostgreSQL.

## 2. Backend Hosting & Sessions
- Deploy `server/` (`npm --workspace=server run build && npm --workspace=server run start`) on Fly.io, Render, Railway, or a VPS behind HTTPS.
- Set `NODE_ENV=production`, a strong cryptographic `SESSION_SECRET`, and set `secure: true` on the `vitafit_session` cookie in `server/src/routes/authRoutes.ts`.
- Disable seed demo accounts (`demo-customer@vitafit.local`) and rotate `ADMIN_SEED_PASSWORD` immediately.

## 3. File Storage: Local Disk → Object Storage (S3 / R2 / Cloud Storage)
- Currently, uploads write to `storage/product-images/` and `storage/feedback-attachments/`.
- Replace the `multer.diskStorage(...)` handlers in `server/src/routes/adminRoutes.ts` and `communityRoutes.ts` with an S3-compatible upload adapter returning signed/CDN URLs.

## 4. Payments: Local Simulator → Razorpay (or Production Gateway)
- `server/src/services/paymentSimulator.ts` defines the `PaymentProvider` interface (`LocalSimulatorProvider`).
- Implement `RazorpayPaymentProvider` using `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` (kept strictly server-side), verify `razorpay_signature` via HMAC-SHA256, and add a webhook endpoint verifying `X-Razorpay-Signature` with `RAZORPAY_WEBHOOK_SECRET`.

## 5. Notifications & Email / WhatsApp
- `server/src/services/notificationService.ts` exposes `getExternalMessagingStatus()`.
- Connect a transactional email provider (Resend, Postmark, or SES) for order confirmations, password reset links, and enquiry alerts, and add verified WhatsApp Business API integration only after obtaining business approval.

## 6. Product Launch Gate
- In `/admin` → **Launch & Settings**, switch `appMode` from `local_demonstration` or `pre_launch` to `future_production`, archive `isDemoRecord` test products, and mark `VitaFit Shwas` / `VitaFit Aarogya` as `available_for_sale` **only** after FSSAI/AYUSH compliance and founder approval.
