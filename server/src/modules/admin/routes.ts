import { Router } from "express";
import { adminController } from "../admin/controller";

const router = Router();

router.get("/overview", adminController.getOverview);
router.get("/users", adminController.getUsers);
router.post("/users/:id/suspend", adminController.suspendUser);
router.post("/users/:id/unsuspend", adminController.unsuspendUser);
router.get("/penalties", adminController.getPenalties);

export { router as adminRoutes };