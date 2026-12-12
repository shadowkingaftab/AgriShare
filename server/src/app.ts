import "dotenv/config";
import crypto from "crypto";
import cors from "cors";
import express, { Request } from "express";
import helmet from "helmet";
import { env } from "./config/env";
import { prisma } from "./config/db";
import { errorHandler } from "./middleware/error";
import { rateLimit } from "./middleware/rateLimit";
import { adminRoutes } from "./modules/admin/routes";
import { authRoutes } from "./modules/auth/routes";
import { bookingsRoutes } from "./modules/bookings/routes";
import { machinesRoutes } from "./modules/machines/routes";
import { penaltiesRoutes } from "./modules/penalties/routes";
import { ratingsRoutes } from "./modules/ratings/routes";
import { searchRoutes } from "./modules/search/routes";
import { usersRoutes } from "./modules/users/routes";
import { walletRoutes } from "./modules/wallet/routes";
import { pricingRoutes } from "./modules/pricing/routes";
import { paymentsRoutes } from "./modules/payments/routes";

const app = express();
const allowedOrigins = env.CLIENT_URL.split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

const isAllowedOrigin = (origin: string) => {
  if (allowedOrigins.includes(origin)) return true;
  // Allow Vercel preview deployments for the configured project domains when a vercel.app origin is explicitly intended.
  // Keep allowlist explicit via CLIENT_URL; do not allow arbitrary origins.
  try {
    const url = new URL(origin);
    return allowedOrigins.some((allowed) => {
      if (!allowed.includes("*")) return false;
      // Support simple wildcard like https://*.vercel.app
      const [scheme, hostPattern] = allowed.split("://");
      if (!scheme || !hostPattern) return false;
      if (url.protocol !== `${scheme}:`) return false;
      if (hostPattern.startsWith("*.")) {
        const suffix = hostPattern.slice(1); // .vercel.app
        return url.host.endsWith(suffix) && url.host.length > suffix.length;
      }
      return false;
    });
  } catch {
    return false;
  }
};

app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || isAllowedOrigin(origin)) {
        callback(null, true);
        return;
      }
      callback(null, false);
    },
  }),
);
app.use(
  express.json({
    limit: "1mb",
    verify: (req: Request & { rawBody?: string }, _res, buf) => {
      // Preserve raw payload for webhook signature verification.
      req.rawBody = buf.toString("utf8");
    },
  }),
);

app.use((req: Request, res, next) => {
  req.id = crypto.randomUUID();
  res.setHeader("X-Request-Id", req.id);
  next();
});

app.get("/health", async (_req, res, next) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({ status: "ok" });
  } catch (error) {
    next(error);
  }
});

app.get("/api/v1/health", (_req, res) => {
  res.redirect(307, "/health");
});

// Basic abuse protection. For multi-instance production use a shared store (Redis).
const authLimiter = rateLimit(30, 15 * 60_000);
const writeLimiter = rateLimit(120, 15 * 60_000);

app.use("/auth", authLimiter, authRoutes);
app.use("/users", writeLimiter, usersRoutes);
app.use("/machines", machinesRoutes);
app.use("/search", searchRoutes);
app.use("/bookings", writeLimiter, bookingsRoutes);
app.use("/wallet", writeLimiter, walletRoutes);
app.use("/ratings", writeLimiter, ratingsRoutes);
app.use("/penalties", penaltiesRoutes);
app.use("/admin", writeLimiter, adminRoutes);
app.use("/pricing", pricingRoutes);
app.use("/payments", paymentsRoutes);

// Versioned aliases (additive; keep existing paths for current clients).
app.use("/api/v1/auth", authLimiter, authRoutes);
app.use("/api/v1/users", writeLimiter, usersRoutes);
app.use("/api/v1/machines", machinesRoutes);
app.use("/api/v1/search", searchRoutes);
app.use("/api/v1/bookings", writeLimiter, bookingsRoutes);
app.use("/api/v1/wallet", writeLimiter, walletRoutes);
app.use("/api/v1/ratings", writeLimiter, ratingsRoutes);
app.use("/api/v1/penalties", penaltiesRoutes);
app.use("/api/v1/admin", writeLimiter, adminRoutes);
app.use("/api/v1/pricing", pricingRoutes);
app.use("/api/v1/payments", paymentsRoutes);

app.use((_req, res) => {
  res.status(404).json({
    error: { code: "common.notFound", message: "Route not found" },
  });
});
app.use(errorHandler);

export { app };
