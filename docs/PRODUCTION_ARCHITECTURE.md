# AgriShare Production Architecture (Target)

## 1. Principles

- **One backend, one database, one business-rule source** for web and Android.
- **Preserve working MVP** (Express+TS+Prisma+Postgres+React/Vite) and evolve it; no unnecessary rewrite.
- **Transaction-safe money/availability operations** (DB transactions, row-level checks, idempotency keys for payment webhooks).
- **Mobile is native React Native (Expo)**, not a WebView.
- **Simple, low-friction UX** for farmers (large tap targets, plain labels, local-language support, low bandwidth tolerance).

## 2. High-Level Components

```text
+---------------------+      HTTPS/JSON       +---------------------------+      +-------------------+
| React Web (Vite)    | --------------------> | Node.js/Express API (TS)  | ---> | PostgreSQL        |
| Farmer/Owner/Admin  |                       | Auth, Booking, Payments,  |      | Prisma migrations |
+---------------------+                       | Search, Notifications     |      +-------------------+
                                              | Jobs/Webhooks             |
+---------------------+      HTTPS/JSON       +-------------+-------------+      +-------------------+
| React Native (Expo) | --------------------> |             |                   | Object Storage    |
| Android (native UI) |                       |             +-----------------> | (machine images)  |
+---------------------+                       |                                 +-------------------+
                                              |                                 +-------------------+
                                              +-------------------------------> | SMS/OTP Provider  |
                                              +-------------------------------> | Payment Gateway   |
                                              +-------------------------------> | Push (FCM)        |
                                              +-------------------------------> | WhatsApp Provider |
                                              +-------------------------------> | Maps/Tiles        |
                                                                                +-------------------+
```

## 3. Repository/Runtime Structure (target)

```text
/AgriShare
  /client                 # existing React web app (evolve to full routed product)
  /server                 # existing Express API (evolve)
  /shared                 # shared constants/types (expand carefully; avoid runtime coupling issues)
  /mobile                 # NEW: Expo React Native Android app (separate client, same API)
  /docs                   # architecture, API contract, baseline, roadmap
  /prisma or server/prisma# existing Prisma location (keep)
```

## 4. Backend (keep & harden)

- **Stack:** Node.js 20+, Express, TypeScript, Prisma, PostgreSQL.
- **Modules (expand existing):** auth, users, machines, search, bookings, wallet/payments, ratings, penalties/disputes, notifications, admin, uploads, invoices.
- **API style:** REST JSON, versioned (`/api/v1` recommended) with backward-compatible aliases during migration.
- **Validation:** Zod at request boundary.
- **Auth:** JWT access token + refresh/session strategy (or short-lived JWT + refresh) with role/permission checks. Move to phone OTP as primary login; keep email/password only as temporary dev fallback behind config if needed.
- **RBAC:** permissions based on capabilities, not a single exclusive role.
- **Idempotency:** required for payment webhooks, booking creation payment confirmation, and notification sends.
- **Errors:** stable error codes (`domain.reason`) and human-readable messages.
- **Observability:** structured logs (pino), request IDs (already present), health/readiness endpoints.

## 5. Data Model (target evolution)

### Core identity
- `User`: id, phone (unique), name, preferredLanguage, status, createdAt.
- `UserRole` (many-to-many) or capability flags: FARMER, OWNER, ADMIN (one account may have multiple).
- `OtpVerification`: phone, code hash, expiresAt, attempts, purpose, consumedAt.
- `Session/RefreshToken` (if used).

### Machines
- `Machine`: ownerId, name, category, brand/model, horsepower, description, hourlyRate (paise), depositAmount (paise), deliveryOptions, active status.
- `MachineImage`: machineId, storageKey/url, width/height, isPrimary, sortOrder.
- `MachineLocation`: machineId, lat/lng, address/village/district/state.
- `MachineAvailability`: machineId, start/end, type (available/blocked/booked-reference).

### Bookings & money
- `Booking`: machineId, farmerId, ownerId(snapshot), start/end, status, price breakdown fields, deposit, total, currency INR, cancellation/refund fields.
- `Payment`: bookingId/userId, provider, providerOrderId/paymentId, amount, status, purpose (topup/booking/deposit), idempotency key, raw webhook ref.
- `Wallet`: userId, balance (paise).
- `LedgerEntry`: walletId, type, amount (signed or typed), referenceType/referenceId, idempotency key.
- `Invoice`: bookingId, invoiceNumber, issuer/recipient snapshot, line items, totals, PDF/storage ref.

### Trust/safety
- `Rating`: bookingId, raterId, rateeId/machineId, score, comment.
- `Penalty`: bookingId/userId, type, amount, status.
- `Warning`: userId, reason, relatedBookingId.
- `Dispute/DamageReport`: bookingId, reporterId, description, evidence images, status, admin resolution.

### Notifications
- `Notification`: userId, channel(s), type, payload, readAt, delivery status.

**Money rule:** all monetary values stored as integer paise. No floats.

## 6. Booking & Availability Rules (must be enforced server-side)

- Booking creation checks machine active + owner not suspended + no overlapping active/pending/confirmed/active/late booking.
- Use DB transaction with serializable isolation or explicit locking strategy for the machine/time window.
- Compute price server-side from machine rates and requested duration; never trust client totals.
- State machine (explicit):
  - `PENDING` -> `CONFIRMED` (owner accepts) or `REJECTED` (owner rejects/refund)
  - `CONFIRMED` -> `ACTIVE` (handover/start)
  - `ACTIVE` -> `COMPLETED` (return) or `LATE` (scheduler)
  - `LATE` -> `COMPLETED` (return + late fee)
  - `PENDING/CONFIRMED` -> `CANCELLED` (farmer cancel before start; policy-based refund)
- Refund/cancellation/late-fee/deposit release are ledgered and idempotent.

## 7. Payments Architecture

- **Phase-in:** keep mock wallet behind explicit dev flag; add real gateway adapter.
- **Provider abstraction:** `PaymentProvider` interface (`createOrder`, `verifyWebhook`, `fetchPayment`).
- **Flow:** server creates order -> client completes checkout -> provider webhook confirms -> server records payment + ledger + booking state transition.
- **Never** mark paid on client-only callback without server verification.

## 8. Search & Discovery

- DB-backed filters: category, price range, radius (lat/lng + haversine/bounding box), availability window, rating.
- Ranking options: Cheapest, Nearest, Best Balance (weighted score) with user-controlled weights.
- Use existing DSA utilities only where they add value (ranking/trie/geo); source of truth remains DB.
- Map view: interactive map (Leaflet/OSM for web; react-native-maps or Expo-compatible map for Android) using same search API.

## 9. Web App (React/Vite)

- Add routing (React Router) and role-aware screens.
- Screens: landing/search, machine detail, auth (phone OTP), farmer dashboard/bookings/wallet/invoices/profile, owner dashboard/listings/requests/earnings, admin dashboard.
- Shared UI system: consistent typography/spacing, large controls, accessible forms, loading/empty/error states.
- i18n: `i18next` resources for en/hi/kn/ta/te/mr.
- Image handling: real upload to storage via signed URL or API upload endpoint.

## 10. Android App (Expo React Native, separate native client)

- **Location:** `/mobile` (new).
- **Stack:** Expo + React Native + TypeScript, React Navigation, TanStack Query, secure token storage.
- **Native features:** camera/image picker for machine photos, location permissions, maps, push notifications.
- **No WebView** for core flows. Screens must be real RN components.
- **Same API contract** and same auth/booking/payment rules.
- **Offline-tolerant UX:** graceful loading/errors; cache recent data where safe.

## 11. Notifications

- In-app notifications stored in DB.
- Delivery adapters (config-driven): SMS/OTP, push (FCM), WhatsApp.
- Trigger points: booking requested/accepted/rejected, reminder, return due, late, payment/invoice, dispute updates.
- Never fake delivery success; record pending/failed/sent states.

## 12. Security & Operations

- Secrets in env vars only. No credentials in repo.
- Rate limit auth/OTP/payment endpoints.
- Validate uploads (type/size) and store outside app server when possible.
- CORS allowlist from env.
- DB migrations via Prisma migrate; no destructive reset in prod.
- Backups/restore plan for Postgres and object storage.

## 13. Deployment (target)

- **Web:** Vercel/static hosting for client.
- **API:** Render/Railway/Fly.io (long-running Node server) with health checks.
- **DB:** managed Postgres (Neon/Supabase/RDS/etc.).
- **Storage:** S3-compatible bucket/CDN.
- **Mobile:** EAS build for Android APK/AAB; environment-configured API base URL.

## 14. Definition of "Production-Ready" for this project

A feature is production-ready only when: UI + API + DB + authz + validation + tests + real integration config (or explicitly documented mock) are complete. External integrations remain "configured required" until sandbox/production credentials are verified.
