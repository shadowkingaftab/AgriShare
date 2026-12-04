"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.app = void 0;
require("dotenv/config");
const express_1 = __importDefault(require("express"));
const helmet_1 = __importDefault(require("helmet"));
const cors_1 = __importDefault(require("cors"));
const error_1 = require("./middleware/error");
const logger_1 = __importDefault(require("./config/logger"));
const env_1 = require("./config/env");
const routes_1 = require("./modules/auth/routes");
const routes_2 = require("./modules/users/routes");
const routes_3 = require("./modules/machines/routes");
const routes_4 = require("./modules/search/routes");
const routes_5 = require("./modules/bookings/routes");
const routes_6 = require("./modules/wallet/routes");
const routes_7 = require("./modules/ratings/routes");
const routes_8 = require("./modules/admin/routes");
const path_1 = __importDefault(require("path"));
const crypto_1 = __importDefault(require("crypto"));
const app = (0, express_1.default)();
exports.app = app;
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)({ origin: env_1.env.CLIENT_URL }));
app.use(express_1.default.json({ limit: "1mb" }));
// Request ID middleware
app.use((req, res, next) => {
    req.id = crypto_1.default.randomUUID();
    next();
});
// Route middleware
app.use("/auth", routes_1.authRoutes);
app.use("/users", routes_2.usersRoutes);
app.use("/machines", routes_3.machinesRoutes);
app.use("/search", routes_4.searchRoutes);
app.use("/bookings", routes_5.bookingsRoutes);
app.use("/wallet", routes_6.walletRoutes);
app.use("/ratings", routes_7.ratingsRoutes);
app.use("/admin", routes_8.adminRoutes);
// Error handler (mounted last)
app.use(error_1.errorHandler);
// Static uploads directory
app.use("/uploads", express_1.default.static(path_1.default.join(process.cwd(), "uploads")));
const PORT = env_1.env.PORT;
app.listen(PORT, () => {
    logger_1.default.info(`AgriShare API listening on port ${PORT}`);
});
