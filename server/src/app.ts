import "dotenv/config";
import crypto from "crypto";
import cors from "cors";
import express, { Request } from "express";
import helmet from "helmet";
import { env } from "./config/env";
import { prisma } from "./config/db";
import { errorHandler } from "./middleware/error";
import { adminRoutes } from "./modules/admin/routes";
import { authRoutes } from "./modules/auth/routes";
import { bookingsRoutes } from "./modules/bookings/routes";
import { machinesRoutes } from "./modules/machines/routes";
import { penaltiesRoutes } from "./modules/penalties/routes";
import { ratingsRoutes } from "./modules/ratings/routes";
import { searchRoutes } from "./modules/search/routes";
import { usersRoutes } from "./modules/users/routes";
import { walletRoutes } from "./modules/wallet/routes";

const app = express();
const allowedOrigins = env.CLIENT_URL.split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(null, false);
    },
  }),
);
app.use(express.json({ limit: "1mb" }));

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

app.use("/auth", authRoutes);
app.use("/users", usersRoutes);
app.use("/machines", machinesRoutes);
app.use("/search", searchRoutes);
app.use("/bookings", bookingsRoutes);
app.use("/wallet", walletRoutes);
app.use("/ratings", ratingsRoutes);
app.use("/penalties", penaltiesRoutes);
app.use("/admin", adminRoutes);
app.use((_req, res) => {
  res.status(404).json({
    error: { code: "common.notFound", message: "Route not found" },
  });
});
app.use(errorHandler);

export { app };
