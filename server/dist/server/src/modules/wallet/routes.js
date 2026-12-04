"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.walletRoutes = void 0;
const express_1 = require("express");
const controller_1 = require("../wallet/controller");
const router = (0, express_1.Router)();
exports.walletRoutes = router;
router.get("/", controller_1.walletController.getWallet);
router.post("/topup", controller_1.walletController.topupWallet);
