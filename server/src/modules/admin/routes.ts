import { Router } from "express";
import { Role } from "../../generated/prisma";
import { requireAuth } from "../../middleware/auth";
import { roleMiddleware } from "../../middleware/role";
import { validateBody, validateParams } from "../../middleware/validate";
import { adminController } from "../admin/controller";
import { adminUserIdSchema, suspendUserSchema } from "./schemas";

const router = Router();

router.use(requireAuth, roleMiddleware([Role.ADMIN]));
router.get("/overview", adminController.getOverview);
router.get("/users", adminController.getUsers);
router.get("/bookings", adminController.getBookings);
router.post(
  "/users/:id/suspend",
  validateParams(adminUserIdSchema),
  validateBody(suspendUserSchema),
  adminController.suspendUser,
);
router.post(
  "/users/:id/unsuspend",
  validateParams(adminUserIdSchema),
  adminController.unsuspendUser,
);
router.get("/penalties", adminController.getPenalties);

export { router as adminRoutes };
