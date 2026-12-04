import logger from "../config/logger";
import { lateReturnJob } from "./lateReturnJob";

const intervalMs = 5 * 60 * 1000;
let interval: NodeJS.Timeout | undefined;

export const scheduler = {
  start() {
    if (interval) return;
    const run = () => {
      void lateReturnJob.run().catch((error: unknown) => {
        logger.error({ err: error }, "Late return job failed");
      });
    };
    run();
    interval = setInterval(run, intervalMs);
    interval.unref();
  },

  stop() {
    if (interval) {
      clearInterval(interval);
      interval = undefined;
    }
  },
};