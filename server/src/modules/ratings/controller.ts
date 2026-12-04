import { Request, Response } from "express";
import { getAuthenticatedUserId } from "../../middleware/auth";
import { asyncHandler } from "../../utils/asyncHandler";
import { ratingsService } from "./service";

export const ratingsController = {
  createRating: asyncHandler(async (req: Request, res: Response) => {
    res.status(201).json(
      await ratingsService.create(getAuthenticatedUserId(req), req.body),
    );
  }),
};