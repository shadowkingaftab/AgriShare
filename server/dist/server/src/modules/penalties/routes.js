"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.penaltiesRoutes = void 0;
const express_1 = require("express");
const controller_1 = require("../penalties/controller");
const router = (0, express_1.Router)();
exports.penaltiesRoutes = router;
router.get("/", controller_1.penaltiesController.getPenalties);
router.get("/rules", controller_1.penaltiesController.getRules);
