import { Router } from "express";
import { walletController } from "../wallet/controller";

const router = Router();

router.get("/", walletController.getWallet);
router.post("/topup", walletController.topupWallet);

export { router as walletRoutes };