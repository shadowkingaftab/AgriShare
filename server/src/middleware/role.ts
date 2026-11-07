import { Request, Response, NextFunction } from "express";
import env from "../config/env";

export const roleMiddleware = (allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    next();
  };
};