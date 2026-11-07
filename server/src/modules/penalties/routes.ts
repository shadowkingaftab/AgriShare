import { Router } from "express";
import { penaltiesController } from "../penalties/controller";

const router = Router();

router.get("/", penaltiesController.getPenalties);
router.get("/rules", penaltiesController.getRules);

export { router as penaltiesRoutes };