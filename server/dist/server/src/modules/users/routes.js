"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.usersRoutes = void 0;
const express_1 = require("express");
const controller_1 = require("../users/controller");
const router = (0, express_1.Router)();
exports.usersRoutes = router;
router.get("/me", controller_1.usersController.getMe);
router.patch("/me", controller_1.usersController.updateMe);
