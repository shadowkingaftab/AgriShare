# AgriShare Implementation Baseline (Phase 1 Audit)

**Date:** 2026-12-11  
**Audited by:** OpenCode (source inspection + local command verification)  
**Scope:** Existing repository only (no destructive rewrites performed)

## 1. Baseline Commands (actual results)

| Check | Command | Result |
|---|---|---|
| Frontend production build | `cd client && npm run build` | **PASS** (`tsc -p tsconfig.build.json && vite build`, built in ~0.8s) |
| Backend TypeScript compilation | `cd server && npx tsc -p tsconfig.json --noEmit` | **PASS** (no output / exit 0) |
| Existing automated tests | `cd server && npm test` (Vitest) | **PASS** (2 files, 9 tests passed: `api/bookings.test.ts`, `dsa.test.ts`) |
| Prisma schema validation | `cd server && npx prisma validate` (with placeholder `DATABASE_URL`) | **PASS** (`The schema at prisma\schema.prisma is valid`) |
| Prisma validation without env | `npx prisma validate` (no `DATABASE_URL`) | **FAILS to resolve env** (expected; schema itself valid when env provided). P1012 missing `DATABASE_URL`. |
| Database connectivity / migrations | Not run | **NOT VERIFIED** (no DB credentials available in workspace; `.env.example` only) |
| API health check (running app) | Not run | **NOT VERIFIED** (no running DB/server instance in this session) |
| Deployed config inspection | Reviewed `render.yaml`, `docker-compose.yml`, `.env.example`, `docs/DEPLOYMENT.md` | **PASS (config present)**; no secret values committed. Secrets are env-managed (`DATABASE_URL` sync:false, `JWT_SECRET` generateValue). |

## 2. Repository Reality (vs README claims)

- **README is aspirational in several areas.** The codebase is a working MVP slice, not the full product described.
- **Monorepo layout:** `client/` (Vite + React + TS, single-page landing + rental dialog), `server/` (Express + TS + Prisma + Postgres), `shared/` (constants/types only), `docs/`.
- **No root workspace package.json**; client and server are independent packages.
- **No mobile app** (`/mobile` absent). No React Native/Expo code.
- **No i18n implementation** (no i18next config/translation files; only language constants in `shared/constants.ts`).
- **No PWA setup** in actual client config (no `vite-plugin-pwa`, no manifest/service worker registration found; README claims PWA).
- **No map UI** (Leaflet/OpenStreetMap not in client deps; only lat/lng stored/displayed as text). DSA geo util exists.
- **No real image upload pipeline** (Multer/Sharp not in server deps; `MachineImage.url` stored as string; seed uses bundled SVG paths; no upload route).
- **Payments are mock-wallet only**. Real provider interface/gateway not implemented. `MOCK_PAYMENTS_ENABLED` gates top-ups (disabled by default). No UPI/cards/PSP.

## 3. Feature Implementation Matrix

Status legend: **Verified** = code exists and relevant build/tests pass / behavior confirmed by inspection. **Partial** = some layers exist but incomplete. **Missing** = not implemented. **Broken** = known failing.

| Feature | Status | Frontend | Backend | DB/Schema | Notes / Evidence |
|---|---|---|---|---|---|
| Project build/run baseline | Verified | `client/package.json` scripts, build passes | `server/package.json` scripts, tsc passes | Prisma schema valid | Builds/tests pass locally. |
| Auth: email/password register/login/me (JWT) | Verified (basic) | `client/src/services/auth.service.ts`, used in `RentalDialog.tsx` | `server/src/modules/auth/*` (`/auth/register,/login,/me`) | `User` model | Roles FARMER/OWNER/ADMIN; bcrypt + JWT. **No phone/OTP auth.** |
| Role-based access control | Partial | No route guards (single page) | `middleware/auth.ts`, `middleware/role.ts` | `Role` enum | Owner/admin routes guarded server-side. Client has no protected routing. |
| User profile (get/update me) | Partial | No profile UI | `GET/PATCH /users/me` (`modules/users/*`) | `User` | API exists; no UI. |
| Machine listing create/update/delete/availability (owner) | Partial | No owner listing UI | `modules/machines/*` (`POST/GET /machines/mine`, `PATCH/DELETE /machines/:id`, `POST /machines/:id/availability`) | `Machine`, `Location`, `Availability`, `MachineImage` | API exists; no image upload endpoint; no camera flow; no pricing suggestions. |
| Machine image upload/storage | Missing | N/A | No upload route; no Multer/Sharp | `MachineImage` table exists | Seed references static `/images/machines/*.svg`. No production object storage. |
| Equipment search & filter | Partial | `App.tsx` uses `/search` with `q/category`; category chips | `GET /search`, `GET /search/suggest` (`modules/search/*`) | `Machine`, `Location` | Works for name+category+optional radius. **No date/time availability filter, no multi-sort views (cheapest/nearest/best) UI, no slider ranking UI.** |
| Distance/ranking (Haversine) | Partial | Distance not shown as km in UI | `dsa/geo.ts` haversine used in search | `Location` | Haversine works. Dijkstra/graph/trie/rankingEngine/maxHeap exist as DSA utils/tests but **not wired to product ranking flow**. |
| Booking create (conflict-safe) | Verified (core) | `RentalDialog.tsx` creates booking | `POST /bookings` transactional, serializable, overlap check | `Booking` | Overlap prevents double-booking for active statuses; wallet hold debited. |
| Booking lifecycle (accept/reject/start/return/cancel) | Partial | No owner/farmer booking management screens | `modules/bookings/*` endpoints exist; state checks | `Booking`, `Wallet`, `LedgerEntry` | Logic present (refunds/late fee/earnings). **Not end-to-end UI-tested; no owner request UI.** |
| Booking history/timeline UI | Missing | Only confirmation inside dialog | `GET /bookings/mine` exists | `Booking` | No history/timeline page. |
| Wallet (balance/topup/ledger) | Partial | Top-up only as dev mock credit in dialog | `GET /wallet`, `POST /wallet/topup` (mock-gated) | `Wallet`, `LedgerEntry` | Real top-up blocked when `MOCK_PAYMENTS_ENABLED=false` (correct safety). No transaction history UI. |
| Payments (real gateway) | Missing | N/A | No provider integration | Ledger supports entries | Mock only; no Razorpay/Stripe/etc. No payment verification/webhooks. |
| Invoices/PDF | Missing | Missing | Missing | Missing | No invoice model/endpoint/UI. |
| Ratings/reviews | Partial | No UI | `POST /ratings` (`modules/ratings/*`) | `Rating` | Updates owner trust score. No review display/moderation UI. |
| Penalties/warnings rules | Partial | No UI | `GET /penalties/rules`, `GET /penalties` (auth) | `Penalty`, `Warning` | Rules exposed; automated late-return job creates warnings/marks LATE. **No damage-report workflow, no 3-late/30-day suspension enforcement logic.** |
| Late return scheduler | Partial | N/A | `jobs/scheduler.ts` + `lateReturnJob.ts` (5-min interval) | `Booking`, `Warning` | Marks ACTIVE overdue as LATE + warning. Runs in-process (ok for single instance; needs prod care). |
| Admin overview/users/suspend/penalties | Partial | No admin UI | `modules/admin/*` routes guarded ADMIN | `User`, `Warning`, `Penalty` | APIs exist. No admin dashboard UI. |
| Notifications (in-app/SMS/push/WhatsApp) | Missing / schema-only | Missing | No notification routes/service delivery | `Notification` model exists (unused) | No delivery integrations; no UI. |
| Localization (6 languages) | Missing | No i18n wiring | N/A | N/A | Only `shared/constants.ts` lists languages. |
| PWA/installability/offline | Missing | No manifest/service worker/plugin | N/A | N/A | README claim not backed by code. |
| Maps (interactive) | Missing | No map component | lat/lng stored | `Location` | Coordinates shown as text only. |
| OTP/phone auth | Missing | Missing | Missing | `User` has email/password only | Schema not designed for phone/OTP. |
| Damage/dispute workflow | Missing | Missing | Missing | No dispute model | Only penalty type enum includes DAMAGE. |
| Reports/analytics (admin) | Partial | Missing | overview counts/revenue only | aggregates | Minimal; no exports/time-series. |
| DSA utilities | Verified (isolated) | N/A | `server/src/dsa/*` (graph, dijkstra, heap, trie, intervalIndex, rankingEngine, bookingQueue, geo) | N/A | Unit-tested (`dsa.test.ts`). Mostly not integrated into live product flows (except geo). |
| Seed data | Partial | Static machine SVGs in `client/public/images/machines/` | `server/prisma/seed.ts` | creates owners/machines/locations/availability/images | Good for demo; idempotent-ish. No bookings/wallet seed. |
| Deployment config | Partial | `client/vercel.json` present | `render.yaml` present, health endpoint `/health` | managed Postgres expected | Docker compose exists but **mismatched/stale** (see issues). |

## 4. Critical Gaps / Risks (prioritized)

1. **Product-surface gap:** UI is essentially a single landing page + booking dialog. No real farmer/owner/admin dashboards, no routing, no auth screens/pages, no booking management, no wallet/history pages.
2. **Auth mismatch with spec:** spec requires phone OTP; implementation is email/password only. Schema changes needed.
3. **No real integrations:** payments, SMS/WhatsApp/push, maps tiles/provider config, object storage, OTP provider - all missing.
4. **Schema gaps for required product:** no invoices, no disputes/damage reports, no multi-role-per-account model (currently single `role` enum), no phone field, no OTP records, no payout/bank details, no audit logs, no notification delivery tracking, no image upload metadata beyond URL.
5. **Booking/wallet edge cases:** wallet top-up endpoint allows mock credits only when enabled (safe) but there is no real payment flow; cancel refund debits/credits are transactional but refund policy is simplistic; `totalSpent` semantics need review (incremented on return and cancellation retained amount).
6. **Search API contract drift:** `docs/API.md` says `GET /search` returns bookings and lists lat/long required; actual implementation returns machines and supports `q/category/lat/lng/radiusKm`.
7. **Docker compose drift:** references `client`/`server` build contexts but sets `VITE_API_URL=http://localhost:5173/api` (wrong for client build-time and wrong path) and runs client as built container; also no migrations step. Needs alignment.
8. **Security/ops:** no rate limiting, no refresh tokens/session revocation, no CORS origin restriction beyond configured list (ok) but no HTTPS enforcement note beyond platform; no structured audit; scheduler in-process.
9. **Tests limited:** only 9 unit/API tests (booking conflict + DSA). No integration tests against real DB, no frontend tests, no auth/role/wallet/rating/admin tests.

## 5. External Credentials / Services Needed (do not mark production-ready without them)

- PostgreSQL connection (`DATABASE_URL`) - required.
- JWT secret (`JWT_SECRET`) - required.
- SMS/OTP provider (e.g., Twilio/MSG91/etc.) for phone auth.
- Payment gateway (e.g., Razorpay/Stripe) sandbox + production keys + webhook secret.
- Maps/tiles provider key/config if using Google Maps/Mapbox (OSM/Leaflet possible without key but needs tile policy compliance).
- Object storage (S3/R2/Supabase Storage/Cloudinary/etc.) for machine images.
- Push notification provider (FCM) + service credentials.
- WhatsApp Business API/provider (optional per spec) credentials.
- Email provider (optional, for receipts/support).

## 6. Safe Fixes Applied in Phase 1

- None to runtime code. Audit/docs only. Existing builds/tests were already passing. 

## 7. Recommended Phase 2 Starting Point

1. Finalize target schema/migrations for: phone+OTP auth, multi-role accounts, invoices, disputes/damage, notifications, image uploads, payment records/webhooks, booking audit fields.
2. Define versioned API contract (`/api/v1` or stable `/`) aligned with web+mobile.
3. Implement real auth (phone OTP) + session model.
4. Build actual web app structure (routing, dashboards, forms, booking flow, wallet/history).
5. Add integration tests with test DB.
6. Then scaffold separate Expo React Native app consuming same API.
