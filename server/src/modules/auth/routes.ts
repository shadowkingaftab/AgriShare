import { Router } from "express";
import { requireAuth } from "../../middleware/auth";
import { validateBody } from "../../middleware/validate";
import { rateLimit } from "../../middleware/rateLimit";
import { authController } from "../auth/controller";
import { loginSchema, registerSchema, otpRequestSchema, otpVerifySchema } from "./schemas";

const router = Router();
const otpLimiter = rateLimit(10, 15 * 60_000);

router.post("/register", validateBody(registerSchema), authController.register);
router.post("/login", validateBody(loginSchema), authController.login);
router.post("/demo", authController.demoLogin);
router.post("/otp/request", otpLimiter, validateBody(otpRequestSchema), authController.requestOtp);
router.post("/otp/verify", otpLimiter, validateBody(otpVerifySchema), authController.verifyOtp);
router.get("/me", requireAuth, authController.getMe);

export { router as authRoutes };
