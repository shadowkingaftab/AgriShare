import { NextFunction, Request, Response } from "express";
import { Role } from "../generated/prisma";
import { ApiError } from "../utils/ApiError";

export const roleMiddleware = (allowedRoles: Role[]) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new ApiError("auth.required", "Authentication required", 401));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(new ApiError("auth.forbidden", "Insufficient permissions", 403));
    }
    return next();
  };
};
