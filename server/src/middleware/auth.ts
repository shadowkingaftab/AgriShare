import { Request, Response, NextFunction } from "express";
import path from "path";
import pino from "pino";
import env from "../config/env";

const logger = pino({
  level: "info",
  transport: {
    target: "pino/file",
    options: { filename: path.join(process.cwd(), "logs", "request.log") },
  },
});

export const requestLogger = (req: Request, res: Response, next: NextFunction) => {
  logger.info({ reqId: req.id, method: req.method, url: req.url }, "Request received");
  next();
};