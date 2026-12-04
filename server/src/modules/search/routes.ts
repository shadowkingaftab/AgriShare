import { Router } from "express";
import { validateQuery } from "../../middleware/validate";
import { searchController } from "../search/controller";
import { searchQuerySchema, searchSuggestSchema } from "./schemas";

const router = Router();

router.get("/suggest", validateQuery(searchSuggestSchema), searchController.suggest);
router.get("/", validateQuery(searchQuerySchema), searchController.search);

export { router as searchRoutes };