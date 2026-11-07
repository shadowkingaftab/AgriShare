import { Router } from "express";
import { usersController } from "../users/controller";

const router = Router();

router.get("/me", usersController.getMe);
router.patch("/me", usersController.updateMe);

export { router as usersRoutes };