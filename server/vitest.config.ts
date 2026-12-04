import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/dsa.test.ts", "tests/api/bookings.test.ts"],
  },
});