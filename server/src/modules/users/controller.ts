import { Request, Response } from "express";
import { getAuthenticatedUserId } from "../../middleware/auth";
import { asyncHandler } from "../../utils/asyncHandler";
import { usersService } from "./service";

export const usersController = {
  getMe: asyncHandler(async (req: Request, res: Response) => {
    res.json(await usersService.getMe(getAuthenticatedUserId(req)));
  }),
  updateMe: asyncHandler(async (req: Request, res: Response) => {
    res.json(await usersService.updateMe(getAuthenticatedUserId(req), req.body));
  }),
};