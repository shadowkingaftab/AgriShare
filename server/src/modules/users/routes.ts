import { Router } from "express";
import { requireAuth } from "../../middleware/auth";
import { validateBody } from "../../middleware/validate";
import { usersController } from "../users/controller";
import { updateUserSchema } from "./schemas";

const router = Router();

router.use(requireAuth);
router.get("/me", usersController.getMe);
router.patch("/me", validateBody(updateUserSchema), usersController.updateMe);

export { router as usersRoutes };