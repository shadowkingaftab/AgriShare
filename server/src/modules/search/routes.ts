import { Router } from "express";
import { searchController } from "../search/controller";

const router = Router();

router.get("/suggest", searchController.suggest);
router.get("/", searchController.search);

export { router as searchRoutes };