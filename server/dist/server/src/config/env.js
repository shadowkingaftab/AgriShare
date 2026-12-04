"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
// Import environment variables with Zod validation
const zod_1 = require("zod");
const envSchema = zod_1.z.object({
    DATABASE_URL: zod_1.z.string().url(),
    JWT_SECRET: zod_1.z.string(),
    JWT_EXPIRES_IN: zod_1.z.string(),
    PORT: zod_1.z.number().default(3000),
    CLIENT_URL: zod_1.z.string(),
    UPLOAD_DIR: zod_1.z.string(),
    VITE_API_URL: zod_1.z.string(),
});
// Parse and export - default export for `import env from "..."`
// Also named export for `import { env } from "..."`
const parsedEnv = envSchema.parse(process.env);
exports.env = parsedEnv;
exports.default = parsedEnv;
