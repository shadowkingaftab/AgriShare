"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ratingsRoutes = void 0;
const express_1 = require("express");
const controller_1 = require("../ratings/controller");
const router = (0, express_1.Router)();
exports.ratingsRoutes = router;
router.post("/", controller_1.ratingsController.createRating);
