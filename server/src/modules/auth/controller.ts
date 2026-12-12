import { Request, Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { getAuthenticatedUserId } from "../../middleware/auth";
import { authService } from "./service";
import { otpAuthService } from "./otp-service";

export const authController = {
  register: asyncHandler(async (req: Request, res: Response) => {
    const user = await authService.register(req.body);
    res.status(201).json(user);
  }),

  login: asyncHandler(async (req: Request, res: Response) => {
    const { email, password } = req.body as { email: string; password: string };
    res.json(await authService.login(email, password));
  }),

  demoLogin: asyncHandler(async (_req: Request, res: Response) => {
    res.json(await authService.demoLogin());
  }),

  requestOtp: asyncHandler(async (req: Request, res: Response) => {
    const result = await otpAuthService.requestOtp(req.body);
    res.json(result);
  }),

  verifyOtp: asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.verifyOtp(req.body);
    res.json(result);
  }),

  getMe: asyncHandler(async (req: Request, res: Response) => {
    res.json(await authService.getMe(getAuthenticatedUserId(req)));
  }),
};
