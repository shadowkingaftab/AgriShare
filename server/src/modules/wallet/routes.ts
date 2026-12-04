import { Router } from "express";
import { requireAuth } from "../../middleware/auth";
import { validateBody } from "../../middleware/validate";
import { walletController } from "../wallet/controller";
import { topupWalletSchema } from "./schemas";

const router = Router();

router.use(requireAuth);
router.get("/", walletController.getWallet);
router.post("/topup", validateBody(topupWalletSchema), walletController.topupWallet);

export { router as walletRoutes };