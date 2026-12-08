# Production deployment

AgriShare uses a Vercel-hosted Vite client, a separate Render Express API, and a
managed PostgreSQL database such as Neon. The API is not deployed as a Vercel
Function because it uses a long-running Express server and a scheduled job.

## 1. Create the database

Create a PostgreSQL database in Neon and copy its connection string. Use the
standard PostgreSQL connection URI with SSL enabled. Keep the URI private.

## 2. Deploy the API to Render

1. Create a Render Blueprint from this repository and select `render.yaml`.
2. Set `DATABASE_URL` to the Neon connection string.
3. Set `CLIENT_URL` to the exact Vercel production origin, for example
   `https://agrishare.vercel.app`. Add additional allowed origins as a
   comma-separated list when needed.
4. Leave `MOCK_PAYMENTS_ENABLED=false` for production. Enabling it issues
   simulated credits and does not process real payments.
5. Render generates `JWT_SECRET`. Do not replace it with a public value.

The API build generates Prisma Client. Each server start runs
`prisma migrate deploy` before serving traffic. Render uses `/health` as its
health check; the endpoint checks database connectivity.

## Explicit sample data seed

The sample seed is opt-in; migrations do not insert data. It creates reserved
demo owner accounts and up to 12 active equipment listings with locations and
availability. Re-running it reuses those users and skips matching listings
instead of changing existing records. A nullable unique `Machine.seedKey`
column identifies these listings; its additive migration leaves existing
records unchanged and is applied by Render's normal `prisma migrate deploy`
startup command. The seed does not create bookings or synthetic wallet
balances.

Run this only after confirming `DATABASE_URL` points to the intended database.
Render applies the additive seed-key migration on startup. In the Render Shell
(service root is `server`), run:

```powershell
npm run db:seed
```

For a local terminal connected to the same database, run
`npx prisma migrate deploy` first, then run `npm run db:seed`.

The command generates Prisma Client and invokes the configured Prisma seed.
It prints created/existing counts and does not print `DATABASE_URL`.

## 3. Deploy the client to Vercel

1. Import the same repository into Vercel.
2. Set the project Root Directory to `client`.
3. Set the build command to `npm run build` and output directory to `dist`.
4. Add `VITE_API_URL` as an environment variable for Production and Preview,
   using the Render API origin without a trailing slash, for example
   `https://agrishare-api.onrender.com`.
5. Deploy or redeploy after setting the variable. Vite embeds it at build time.

The Vercel rewrite serves the SPA entry point for client-side routes. Add each
preview origin to Render's `CLIENT_URL` setting if previews need API access.

## Local API

Copy `.env.example` to `server/.env`, set a local or hosted PostgreSQL
`DATABASE_URL`, and set a random development `JWT_SECRET` of at least 32
characters. Then run:

```powershell
docker compose up -d db
Set-Location server
npm install --include=dev
npx prisma migrate dev
npm run dev
```

In another terminal, set `VITE_API_URL=http://localhost:3000` in
`client/.env.local`, then run `npm ci` and `npm run dev` from `client`.

The current payment provider is a mock. Real payment processing and durable
machine image storage require integrating external providers before enabling
those features in production.
