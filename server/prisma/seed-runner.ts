import { randomBytes } from "node:crypto";
import { spawnSync } from "node:child_process";

const args = process.argv.slice(2);
const demo = args.includes("--demo") || process.env.SEED_MODE === "demo";
const cmd = process.platform === "win32" ? "npx.cmd" : "npx";
const seedFile = demo ? "prisma/seed-demo.ts" : "prisma/seed.ts";
const result = spawnSync(cmd, ["tsx", seedFile], { stdio: "inherit", env: process.env });
process.exit(result.status ?? 1);
