import { Router } from "express";
import { Role } from "../../generated/prisma";
import { requireAuth } from "../../middleware/auth";
import { roleMiddleware } from "../../middleware/role";
import { validateBody, validateParams } from "../../middleware/validate";
import { machinesController } from "../machines/controller";
import {
  createMachineSchema,
  machineIdSchema,
  updateAvailabilitySchema,
  updateMachineSchema,
} from "./schemas";

const router = Router();

router.use(requireAuth, roleMiddleware([Role.OWNER]));
router.post("/", validateBody(createMachineSchema), machinesController.createMachine);
router.get("/mine", machinesController.getMyMachines);
router.patch(
  "/:id",
  validateParams(machineIdSchema),
  validateBody(updateMachineSchema),
  machinesController.updateMachine,
);
router.delete("/:id", validateParams(machineIdSchema), machinesController.deleteMachine);
router.post(
  "/:id/availability",
  validateParams(machineIdSchema),
  validateBody(updateAvailabilitySchema),
  machinesController.updateAvailability,
);

export { router as machinesRoutes };