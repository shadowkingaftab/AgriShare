import { Router } from "express";
import { ratingsController } from "../ratings/controller";

const router = Router();

router.post("/", ratingsController.createRating);

export { router as ratingsRoutes };