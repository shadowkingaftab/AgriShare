# AgriShare Implementation Roadmap (Phased)

This roadmap is grounded in the Phase 1 audit. It preserves working code and sequences work to produce a deployable product.

## Phase 1 — Audit & Architecture (THIS PHASE) ✅

**Deliverables**
- `docs/IMPLEMENTATION_BASELINE.md` (actual status + command results)
- `docs/PRODUCTION_ARCHITECTURE.md`
- `docs/API_CONTRACT.md`
- `docs/IMPLEMENTATION_ROADMAP.md`

**Exit criteria (met)**
- Existing builds/tests pass; schema validates.
- Real gaps identified; no destructive rewrite.

## Phase 2 — Foundation Fixes (DB + Auth + API contract)

**Goal:** make backend safe and extensible for web+mobile.

**Work**
1. **Schema migration plan (additive first):**
   - Add `phone`, `preferredLanguage`, OTP tables, multi-role support (user_roles/capabilities) while keeping existing email/password working temporarily.
   - Add booking pricing snapshots, deposit fields, invoice/payment/dispute/notification-delivery models.
   - Add image storage metadata (key/provider) and soft-delete/audit timestamps where needed.
2. **Auth v1:** phone OTP request/verify (provider adapter, dev mock behind flag), JWT issuance, rate limiting.
3. **API normalization:** `/api/v1` prefix, consistent DTOs, fix search/docs contract drift, pagination.
4. **Security:** rate limits (auth/OTP), upload validation, tighten CORS/env validation, request logging.
5. **Tests:** integration tests with test Postgres for auth/booking/wallet/role checks.

**Exit criteria**
- Migrations apply cleanly; old data preserved.
- Phone OTP works in dev mock mode; real provider configurable.
- Core endpoints versioned and documented.

## Phase 3 — Web Product (Farmer/Owner/Admin)

**Goal:** replace landing-page-only UI with real workflows.

**Work**
1. **App shell:** routing, auth guards, layout, i18n (en/hi/kn/ta/te/mr), theme, error/loading/empty states.
2. **Farmer flows:** phone login, profile/location, search (filters/sort/map), machine detail, booking, payment/wallet, booking history, invoices.
3. **Owner flows:** list machine (camera/upload), pricing/availability, request inbox accept/reject, handover/return, earnings/invoices.
4. **Admin flows:** users, listings moderation, bookings, disputes/damage, reports.
5. **Maps:** Leaflet + OSM (or configured provider) interactive map/list sync.
6. **Images:** real upload endpoint + object storage; show real machine photos.

**Exit criteria**
- All three roles can complete core journeys end-to-end in browser.
- No hardcoded data for core flows; real API persistence.

## Phase 4 — Payments, Notifications, Invoices, Safety

**Goal:** production-grade transaction and communication flows.

**Work**
1. **Payments:** gateway adapter (sandbox), order creation, webhook verification, idempotent ledger posting, booking state transitions.
2. **Invoices:** invoice numbers, immutable snapshots, PDF/download endpoint, UI.
3. **Notifications:** in-app + adapters for SMS/push/WhatsApp (config-driven, delivery status tracked).
4. **Disputes/damage:** report creation, evidence images, admin resolution, penalties.
5. **Late-return policy:** enforce 3-late/30-day rule transactionally; suspension workflow.
6. **Observability:** audit logs for money/admin actions.

**Exit criteria**
- Sandbox payments verified end-to-end; webhooks idempotent.
- Invoice generated for completed/paid booking.
- Notifications recorded with real delivery status.

## Phase 5 — Native Android App (Expo) + Deploy

**Goal:** separate native mobile client using same backend.

**Work**
1. **Scaffold `/mobile`** with Expo RN + TS + React Navigation + TanStack Query.
2. **Native screens:** auth (OTP), search/map, machine detail, booking, wallet, history, owner listing/camera upload, owner requests, profile.
3. **Native integrations:** camera/image picker, location, push token registration, deep links (if needed).
4. **Parity checks:** run against same API contract; add contract tests/smoke tests.
5. **Deployment:** env configs, Render API + managed Postgres + storage + web deploy; EAS Android build.
6. **QA:** end-to-end smoke tests (web + API + Android), rollback/migration checks.

**Exit criteria**
- Android app runs natively (no WebView) for core flows.
- Web + Android both operate against same backend/DB with consistent results.

## Cross-cutting backlog (must be handled during phases)

- Fix `docs/API.md` drift (currently inaccurate for search/users).
- Fix docker-compose env/build drift.
- Add rate limiting and abuse protection.
- Add pagination and indexes for search/bookings/ledger.
- Add test DB/CI pipeline; expand tests beyond 9 cases.
- Accessibility pass (labels, contrast, focus, large touch targets).
- Data migration/backfill scripts for role/phone model.

## Immediate next actions (Phase 2 kickoff)

1. Design Prisma migration for multi-role + phone/OTP + payment/invoice/dispute models (additive).
2. Introduce `/api/v1` router and response/DTO mappers.
3. Implement OTP service interface + dev mock provider.
4. Add test database config and integration test harness.
5. Build web routing shell before adding more features to the single-page landing.
