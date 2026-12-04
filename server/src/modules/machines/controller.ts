import { Request, Response } from "express";
import { ErrorDTO } from "shared/types";

export const machinesController = {
  createMachine: async (req: Request, res: Response) => {
    res.status(500).json({ error: { code: "not.implemented", message: "NOT_IMPLEMENTED" } } as ErrorDTO);
  },
  getMyMachines: async (req: Request, res: Response) => {
    res.status(500).json({ error: { code: "not.implemented", message: "NOT_IMPLEMENTED" } } as ErrorDTO);
  },
  updateMachine: async (req: Request, res: Response) => {
    res.status(500).json({ error: { code: "not.implemented", message: "NOT_IMPLEMENTED" } } as ErrorDTO);
  },
  deleteMachine: async (req: Request, res: Response) => {
    res.status(500).json({ error: { code: "not.implemented", message: "NOT_IMPLEMENTED" } } as ErrorDTO);
  },
  updateAvailability: async (req: Request, res: Response) => {
    res.status(500).json({ error: { code: "not.implemented", message: "NOT_IMPLEMENTED" } } as ErrorDTO);
  },
};