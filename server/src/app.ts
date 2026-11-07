import "dotenv/config";
import express from "express";
import helmet from "helmet";
import cors from "cors";
import { rateLimit } from "./middleware/rateLimit";
import { errorHandler } from "./middleware/error";
import logger from "./config/logger";
import { prisma } from "./config/db";
import { env } from "./config/env";
import { authRoutes } from "./modules/auth/routes";
import { usersRoutes } from "./modules/users/routes";
import { machinesRoutes } from "./modules/machines/routes";
import { searchRoutes } from "./modules/search/routes";
import { bookingsRoutes } from "./modules/bookings/routes";
import { walletRoutes } from "./modules/wallet/routes";
import { ratingsRoutes } from "./modules/ratings/routes";
import { adminRoutes } from "./modules/admin/routes";
import { Request } from "express";
import path from "path";
import crypto from "crypto";

const app = express();

app.use(helmet());
app.use(cors({ origin: env.CLIENT_URL }));
app.use(express.json({ limit: "1mb" }));

// Request ID middleware
app.use((req: Request, res, next) => {
  req.id = crypto.randomUUID();
  next();
});

// Route middleware
app.use("/auth", authRoutes);
app.use("/users", usersRoutes);
app.use("/machines", machinesRoutes);
app.use("/search", searchRoutes);
app.use("/bookings", bookingsRoutes);
app.use("/wallet", walletRoutes);
app.use("/ratings", ratingsRoutes);
app.use("/admin", adminRoutes);

// Error handler (mounted last)
app.use(errorHandler);

// Static uploads directory
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

const PORT = env.PORT;

app.listen(PORT, () => {
  logger.info(`AgriShare API listening on port ${PORT}`);
});

export { app };