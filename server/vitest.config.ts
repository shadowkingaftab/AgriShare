import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: [
      "src/tests/dsa.test.ts",
      "src/tests/api/bookings.test.ts",
      "src/tests/rankingEngine.test.ts",
      "src/tests/pricingEngine.test.ts",
    ],
  },
});
