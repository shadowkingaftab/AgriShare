import { Request, Response, NextFunction } from "express";

export const rateLimit = (limit: number, windowMs: number) => {
  return (req: Request, res: Response, next: NextFunction) => {
    next();
  };
};