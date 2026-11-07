import { Request, Response, NextFunction } from "express";

export const upload = () => {
  return (req: Request, res: Response, next: NextFunction) => {
    next();
  };
};