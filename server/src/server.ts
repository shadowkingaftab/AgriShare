import { app } from "./app";
import { prisma } from "./config/db";
import { env } from "./config/env";
import logger from "./config/logger";
import { scheduler } from "./jobs/scheduler";

const server = app.listen(env.PORT, () => {
  logger.info({ port: env.PORT }, "AgriShare API listening");
  scheduler.start();
});

const shutdown = (signal: string) => {
  logger.info({ signal }, "Shutting down API");
  scheduler.stop();
  server.close(() => {
    void prisma.$disconnect().then(() => process.exit(0));
  });
};

process.once("SIGTERM", () => shutdown("SIGTERM"));
process.once("SIGINT", () => shutdown("SIGINT"));
