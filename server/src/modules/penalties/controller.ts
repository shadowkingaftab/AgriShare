import { Request, Response } from "express";
import { ErrorDTO } from "shared/types";

export const penaltiesController = {
  getPenalties: async (req: Request, res: Response) => {
    res.status(500).json({ error: { code: "not.implemented", message: "NOT_IMPLEMENTED" } } as ErrorDTO);
  },
  getRules: async (req: Request, res: Response) => {
    res.status(500).json({ error: { code: "not.implemented", message: "NOT_IMPLEMENTED" } } as ErrorDTO);
  },
};