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

router.get("/mine", requireAuth, roleMiddleware([Role.OWNER]), machinesController.getMyMachines);
router.get("/mine/list", requireAuth, roleMiddleware([Role.OWNER]), machinesController.getMyMachines);
router.post("/", requireAuth, roleMiddleware([Role.OWNER]), validateBody(createMachineSchema), machinesController.createMachine);
router.get("/:id", validateParams(machineIdSchema), machinesController.getMachine);
router.patch(
  "/:id",
  requireAuth,
  roleMiddleware([Role.OWNER]),
  validateParams(machineIdSchema),
  validateBody(updateMachineSchema),
  machinesController.updateMachine,
);
router.delete("/:id", requireAuth, roleMiddleware([Role.OWNER]), validateParams(machineIdSchema), machinesController.deleteMachine);
router.post(
  "/:id/availability",
  requireAuth,
  roleMiddleware([Role.OWNER]),
  validateParams(machineIdSchema),
  validateBody(updateAvailabilitySchema),
  machinesController.updateAvailability,
);

export { router as machinesRoutes };
