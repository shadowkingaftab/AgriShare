import { Router } from "express";
import { machinesController } from "../machines/controller";

const router = Router();

router.post("/", machinesController.createMachine);
router.get("/mine", machinesController.getMyMachines);
router.patch("/:id", machinesController.updateMachine);
router.delete("/:id", machinesController.deleteMachine);
router.post("/:id/availability", machinesController.updateAvailability);

export { router as machinesRoutes };