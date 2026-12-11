# AgriShare API Contract (Target, v1)

This contract is the shared source of truth for **web** and **Android (Expo RN)** clients.
Existing endpoints are noted; target endpoints are marked **(planned)** where not yet implemented.

## Conventions

- Base URL: `https://<api-host>` (prod) / `http://localhost:3000` (dev)
- Proposed prefix: `/api/v1` (keep unprefixed aliases during migration)
- Auth: `Authorization: Bearer <access_token>`
- Content-Type: `application/json` unless file upload (`multipart/form-data`)
- Money: integer **paise** (INR). Example: ₹850/hr = `85000`.
- Timestamps: ISO 8601 UTC strings.
- IDs: current implementation uses integer IDs; target may migrate to UUIDs (breaking change, versioned). New clients should treat IDs as opaque strings in DTOs where feasible.

### Standard error

```json
{ "error": { "code": "domain.reason", "message": "Human readable message", "details": {} } }
```

### Standard auth/permission rules
- 401 `auth.required` / `auth.invalid`
- 403 `auth.forbidden` / `auth.suspended`
- 404 for missing resources (or hidden resources where appropriate)

## 1. Auth / Identity

### Existing (current)
- `POST /auth/register` body `{name,email,password,role:"FARMER"|"OWNER"}` -> `User`
- `POST /auth/login` body `{email,password}` -> `{token,user}`
- `GET /auth/me` -> `User`

### Target (phone OTP, multi-role)
- `POST /api/v1/auth/otp/request` **(planned)**
  - body `{ phone: string, purpose: "login"|"register" }`
  - resp `{ requestId, expiresAt, cooldownSeconds }` (never return OTP)
- `POST /api/v1/auth/otp/verify` **(planned)**
  - body `{ requestId, phone, otp, name? }`
  - resp `{ accessToken, refreshToken?, user }`
- `POST /api/v1/auth/refresh` **(planned)**
- `POST /api/v1/auth/logout` **(planned)**
- `GET /api/v1/auth/me` (current equivalent: `/auth/me`)
  - resp `UserDTO`

`UserDTO` (target)
```json
{
  "id": "string",
  "name": "string|null",
  "phone": "+91...",
  "email": "string|null",
  "roles": ["FARMER","OWNER","ADMIN"],
  "preferredLanguage": "en|hi|kn|ta|te|mr",
  "trustScore": 4.8,
  "suspendedAt": null,
  "createdAt": "ISO"
}
```

## 2. Users / Profile

- `GET /users/me` (existing) / `GET /api/v1/users/me` **(planned alias)**
- `PATCH /users/me` (existing) body `{name?, email?}`
- `PATCH /api/v1/users/me` **(planned)** body `{name?, preferredLanguage?, location?}`
- `GET /api/v1/users/:id/public-profile` **(planned)** (limited fields)

## 3. Machines (Owner)

### Existing
- `POST /machines` (OWNER) create
- `GET /machines/mine` (OWNER)
- `PATCH /machines/:id` (OWNER)
- `DELETE /machines/:id` (OWNER) -> soft-disable
- `POST /machines/:id/availability` (OWNER) `{isAvailable:boolean}`

### Target
- `POST /api/v1/machines` (OWNER)
  - body `MachineFormDTO`
- `GET /api/v1/machines/mine` (OWNER)
- `GET /api/v1/machines/:id` (public/auth) machine detail
- `PATCH /api/v1/machines/:id` (OWNER)
- `POST /api/v1/machines/:id/images` **(planned)** multipart or signed-upload init
- `DELETE /api/v1/machines/:id/images/:imageId` **(planned)**
- `PUT /api/v1/machines/:id/availability` **(planned)** calendar blocks/windows
- `POST /api/v1/machines/:id/availability` (existing simple toggle; keep for compatibility)

`MachineFormDTO` (target)
```json
{
  "name": "Mahindra 575 DI",
  "category": "TRACTOR|HARVESTER|SPRAYER|PLOUGH|SEEDER|ROTAVATOR|PUMP|THRESHER|OTHER",
  "description": "...",
  "brand": "Mahindra",
  "model": "575 DI",
  "horsepower": 45,
  "hourlyRatePaise": 85000,
  "depositPaise": 100000,
  "location": {"latitude": 12.52, "longitude": 76.89, "label": "Mandya"},
  "isActive": true
}
```

`MachineDTO` (target)
```json
{
  "id": "...",
  "ownerId": "...",
  "ownerName": "...",
  "ownerTrustScore": 4.8,
  "name": "...",
  "category": "TRACTOR",
  "description": "...",
  "hourlyRatePaise": 85000,
  "depositPaise": 100000,
  "images": [{"id":"...","url":"https://...","isPrimary":true}],
  "location": {"latitude": 12.52, "longitude": 76.89, "label": "Mandya"},
  "distanceKm": 4.2,
  "isActive": true
}
```

## 4. Search / Discovery

### Existing
- `GET /search?q=&category=&latitude=&longitude=&radiusKm=` -> `{machines: MachineSummaryDTO[]}`
- `GET /search/suggest?q=&category=` -> `{machines: MachineSummaryDTO[]}`

### Target
- `GET /api/v1/search` query:
  - `q`, `category`, `latitude`, `longitude`, `radiusKm`
  - `startTime`, `endTime` **(planned availability filter)**
  - `minPricePaise`, `maxPricePaise` **(planned)**
  - `sort=best|cheapest|nearest|rating` **(planned)**
  - `priceWeight,distanceWeight,ratingWeight` **(planned)**
- `GET /api/v1/search/suggest?q=`
- Response:
```json
{ "machines": [/*MachineDTO*/], "total": 123, "page": 1, "pageSize": 20 }
```

## 5. Bookings

### Existing
- `POST /bookings` body `{machineId,startTime,endTime,purpose?}`
- `GET /bookings/mine`
- `GET /bookings/requests` (OWNER)
- `PATCH /bookings/:id/accept` (OWNER)
- `PATCH /bookings/:id/reject` (OWNER)
- `PATCH /bookings/:id/start`
- `PATCH /bookings/:id/return`
- `PATCH /bookings/:id/cancel`

### Target
- `POST /api/v1/bookings` (FARMER capability)
  - body `{machineId,startTime,endTime,purpose?,paymentMethod:"wallet"|"gateway"}`
  - resp `BookingDTO`
- `GET /api/v1/bookings/mine?role=farmer|owner&status=`
- `GET /api/v1/bookings/:id`
- `POST /api/v1/bookings/:id/accept` (OWNER) **(planned method normalization)**
- `POST /api/v1/bookings/:id/reject` (OWNER)
- `POST /api/v1/bookings/:id/start` (OWNER/FARMER per flow)
- `POST /api/v1/bookings/:id/return` (OWNER/FARMER per flow)
- `POST /api/v1/bookings/:id/cancel` (FARMER)
- `POST /api/v1/bookings/:id/dispute` **(planned)**

`BookingDTO` (target)
```json
{
  "id": "...",
  "machineId": "...",
  "machineName": "...",
  "farmerId": "...",
  "farmerName": "...",
  "ownerId": "...",
  "ownerName": "...",
  "startTime": "ISO",
  "endTime": "ISO",
  "status": "PENDING|REJECTED|CONFIRMED|ACTIVE|LATE|CANCELLED|COMPLETED",
  "pricing": {
    "hourlyRatePaise": 85000,
    "hours": 2,
    "rentPaise": 170000,
    "depositPaise": 100000,
    "platformFeePaise": 0,
    "lateFeePaise": 0,
    "totalPaise": 270000
  },
  "createdAt": "ISO"
}
```

## 6. Wallet / Payments / Invoices

### Existing
- `GET /wallet`
- `POST /wallet/topup` body `{amount}` (mock-gated)

### Target
- `GET /api/v1/wallet`
- `GET /api/v1/wallet/ledger?cursor=`
- `POST /api/v1/payments/orders` **(planned)** body `{purpose:"wallet_topup"|"booking", amountPaise, bookingId?}` -> provider order
- `POST /api/v1/payments/webhook/:provider` **(planned, public, signature-verified, idempotent)**
- `GET /api/v1/payments/:id` **(planned)**
- `GET /api/v1/invoices/:id` **(planned)**
- `GET /api/v1/invoices/:id/pdf` **(planned)**
- `GET /api/v1/bookings/:id/invoice` **(planned)**

## 7. Ratings / Trust

### Existing
- `POST /ratings` body `{bookingId,rating,comment?}`

### Target
- `POST /api/v1/ratings`
- `GET /api/v1/machines/:id/ratings` **(planned)**
- `GET /api/v1/users/:id/ratings` **(planned)**

## 8. Penalties / Disputes / Admin

### Existing
- `GET /penalties/rules`
- `GET /penalties` (auth)
- `GET /admin/overview` (ADMIN)
- `GET /admin/users` (ADMIN)
- `POST /admin/users/:id/suspend` body `{reason}`
- `POST /admin/users/:id/unsuspend`
- `GET /admin/penalties` (ADMIN)

### Target
- `POST /api/v1/bookings/:id/damage-report` **(planned)**
- `GET /api/v1/admin/disputes` **(planned)**
- `PATCH /api/v1/admin/disputes/:id` **(planned)**
- `GET /api/v1/admin/reports/summary` **(planned)**
- `GET /api/v1/admin/bookings` **(planned)**
- `GET /api/v1/admin/machines` **(planned)**

## 9. Notifications

- `GET /api/v1/notifications` **(planned)**
- `POST /api/v1/notifications/:id/read` **(planned)**
- `POST /api/v1/devices/push-token` **(planned, mobile)**

## 10. Health / Ops

- `GET /health` (existing) - DB connectivity check, returns 200 `{status:"ok"}`.
- `GET /api/v1/health` **(planned alias)**.

## 11. Contract Gaps to Fix (current code vs this contract)

- Add phone OTP auth + multi-role users.
- Normalize booking action methods/paths and expose booking detail.
- Add real payment order/webhook/verification + invoices.
- Add image upload endpoints and object storage URLs.
- Add search filters/sort/availability-window and pagination.
- Add notifications/disputes/admin moderation endpoints.
- Align docs/API.md with actual behavior (search currently returns machines, not bookings).
- Add API versioning and consistent DTO naming.
