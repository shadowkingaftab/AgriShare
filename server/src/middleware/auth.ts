import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import { env } from "../config/env";
import { prisma } from "../config/db";
import { ApiError } from "../utils/ApiError";

type AuthToken = JwtPayload & {
  role: "FARMER" | "OWNER" | "ADMIN";
};

export const requireAuth = (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  const authorization = req.header("authorization");
  const [scheme, token] = authorization?.split(" ") ?? [];

  if (scheme !== "Bearer" || !token) {
    return next(new ApiError("auth.required", "Authentication required", 401));
  }

  let payload: string | JwtPayload;
  try {
    payload = jwt.verify(token, env.JWT_SECRET);
  } catch {
    return next(new ApiError("auth.invalid", "Invalid authentication token", 401));
  }
  if (
    typeof payload === "string" ||
    typeof payload.sub !== "string" ||
    !/^\d+$/.test(payload.sub) ||
    !["FARMER", "OWNER", "ADMIN"].includes((payload as AuthToken).role)
  ) {
    return next(new ApiError("auth.invalid", "Invalid authentication token", 401));
  }

  const user = {
    id: Number(payload.sub),
    role: (payload as AuthToken).role,
  };
  void prisma.user
    .findUnique({
      where: { id: user.id },
      select: { role: true, suspendedAt: true },
    })
    .then((record) => {
      if (!record || record.role !== user.role) {
        next(new ApiError("auth.invalid", "Invalid authentication token", 401));
        return;
      }
      if (record.suspendedAt) {
        next(new ApiError("auth.suspended", "This account is suspended", 403));
        return;
      }
      req.user = user;
      next();
    })
    .catch(next);
};

export const getAuthenticatedUserId = (req: Request): number => {
  if (!req.user) {
    throw new ApiError("auth.required", "Authentication required", 401);
  }
  return req.user.id;
};
