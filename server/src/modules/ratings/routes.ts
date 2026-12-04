import { Router } from "express";
import { requireAuth } from "../../middleware/auth";
import { validateBody } from "../../middleware/validate";
import { ratingsController } from "../ratings/controller";
import { createRatingSchema } from "./schemas";

const router = Router();

router.post("/", requireAuth, validateBody(createRatingSchema), ratingsController.createRating);

export { router as ratingsRoutes };