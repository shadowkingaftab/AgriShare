// Import environment variables with Zod validation
import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().url(),
  JWT_SECRET: z.string(),
  JWT_EXPIRES_IN: z.string(),
  PORT: z.number().default(3000),
  CLIENT_URL: z.string(),
  UPLOAD_DIR: z.string(),
  VITE_API_URL: z.string(),
});

// Parse and export - default export for `import env from "..."`
// Also named export for `import { env } from "..."`
const parsedEnv = envSchema.parse(process.env);
export default parsedEnv;
export { parsedEnv as env };