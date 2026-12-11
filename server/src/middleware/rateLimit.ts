import { NextFunction, Request, Response } from "express";
import { ApiError } from "../utils/ApiError";

type Bucket = { count: number; resetAt: number };

export const rateLimit = (limit: number, windowMs: number) => {
  const buckets = new Map<string, Bucket>();
  return (req: Request, _res: Response, next: NextFunction) => {
    const now = Date.now();
    const key = `${req.ip}:${req.baseUrl}${req.path}`;
    const bucket = buckets.get(key);
    if (!bucket || bucket.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    if (bucket.count >= limit) {
      return next(
        new ApiError(
          "common.rateLimited",
          "Too many requests. Please wait and try again.",
          429,
        ),
      );
    }
    bucket.count += 1;
    // opportunistic cleanup
    if (buckets.size > 5000) {
      for (const [k, v] of buckets) if (v.resetAt <= now) buckets.delete(k);
    }
    return next();
  };
};