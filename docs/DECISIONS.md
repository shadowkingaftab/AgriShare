# Decisions Log

## Initial Setup

- **Project Structure**: Monorepo-style setup with `client` (Vite React TS), `server` (Node TS), and `shared` constants package.
- **Shared Constants**: Created `shared/constants.ts` with roles (FARMER, OWNER, ADMIN), machine categories (TRACTOR, HARVESTER, SPRAYER, PLOUGH, SEEDER, ROTAVATOR, PUMP, THRESHER, OTHER), booking statuses, penalty values, and languages.
- **Database**: PostgreSQL 16 via Docker with named volume `pg_data` for persistence.
- **Environment Variables**: `.env.example` generated with DATABASE_URL, JWT_SECRET, JWT_EXPIRES_IN, PORT, CLIENT_URL, UPLOAD_DIR, VITE_API_URL.
- **Build Tooling**: Both client and server initialized with their respective package managers and TypeScript configured.

## Phase 2

- **Client**: Vite React TS initialized with routing, UI components, hooks, services, and store.
- **Server**: Node TS initialized with Express, Prisma ORM, modular route structure, and test suite.
- **API**: RESTful API design with versioned routes and middleware (auth, rate limiting, validation).
- **Deployment**: Docker Compose orchestrates db, api, and client services.

## Phase 3

- **Features**: Booking system, machine management, penalty system, wallet/payments, search and filtering.
- **Testing**: Jest/vitest unit tests, Playwright e2e tests.
- **CI/CD**: GitHub Actions workflow configured for lint, typecheck, and test.