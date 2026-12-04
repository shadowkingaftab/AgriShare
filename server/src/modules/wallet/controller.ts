import { Request, Response } from "express";
import { getAuthenticatedUserId } from "../../middleware/auth";
import { asyncHandler } from "../../utils/asyncHandler";
import { walletService } from "./service";

export const walletController = {
  getWallet: asyncHandler(async (req: Request, res: Response) => {
    res.json(await walletService.getWallet(getAuthenticatedUserId(req)));
  }),
  topupWallet: asyncHandler(async (req: Request, res: Response) => {
    const { amount } = req.body as { amount: number };
    res.status(201).json(
      await walletService.topup(getAuthenticatedUserId(req), amount),
    );
  }),
};