"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.searchRoutes = void 0;
const express_1 = require("express");
const controller_1 = require("../search/controller");
const router = (0, express_1.Router)();
exports.searchRoutes = router;
router.get("/suggest", controller_1.searchController.suggest);
router.get("/", controller_1.searchController.search);
