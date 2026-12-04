import { ErrorRequestHandler } from "express";
import { Prisma } from "../generated/prisma";
import { ZodError } from "zod";
import logger from "../config/logger";
import { ApiError } from "../utils/ApiError";

export const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  if (err instanceof ZodError) {
    res.status(400).json({
      error: {
        code: "validation.invalid",
        message: err.issues.map((issue) => issue.message).join(", "),
      },
    });
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      res.status(409).json({
        error: { code: "common.conflict", message: "A record already exists" },
      });
      return;
    }
    if (err.code === "P2025") {
      res.status(404).json({
        error: { code: "common.notFound", message: "Record not found" },
      });
      return;
    }
  }

  const statusCode = err instanceof ApiError ? err.statusCode : 500;
  const code = err instanceof ApiError ? err.code : "common.error";
  const message =
    err instanceof ApiError ? err.message : "Internal Server Error";

  if (statusCode >= 500) {
    logger.error({ err, requestId: req.id }, "Request failed");
  }

  res.status(statusCode).json({ error: { code, message } });
};
