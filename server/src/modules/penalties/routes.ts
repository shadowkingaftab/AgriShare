import { Router } from "express";
import { requireAuth } from "../../middleware/auth";
import { penaltiesController } from "../penalties/controller";

const router = Router();

router.get("/rules", penaltiesController.getRules);
router.get("/", requireAuth, penaltiesController.getPenalties);

export { router as penaltiesRoutes };