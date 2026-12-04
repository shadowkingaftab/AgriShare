import { Request, Response } from "express";
import { ErrorDTO } from "shared/types";

export const ratingsController = {
  createRating: async (req: Request, res: Response) => {
    res.status(500).json({ error: { code: "not.implemented", message: "NOT_IMPLEMENTED" } } as ErrorDTO);
  },
};