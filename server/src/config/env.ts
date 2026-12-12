import { z } from "zod";

const bool = (def: boolean) =>
  z
    .string()
    .optional()
    .default(def ? "true" : "false")
    .transform((value) => value === "true");

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  DATABASE_URL: z.string().url(),
  JWT_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.string().default("1d"),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  CLIENT_URL: z.string().default("http://localhost:5173"),
  UPLOAD_DIR: z.string().default("./uploads"),
  DEMO_MODE: bool(false),

  // Payments
  MOCK_PAYMENTS_ENABLED: bool(false),
  RAZORPAY_KEY_ID: z.string().optional().default(""),
  RAZORPAY_KEY_SECRET: z.string().optional().default(""),
  RAZORPAY_WEBHOOK_SECRET: z.string().optional().default(""),

  // OTP/SMS
  SMS_PROVIDER: z.enum(["none", "dev", "twilio"]).default("none"),
  DEV_OTP_CODE: z.string().optional().default(""),
  TWILIO_ACCOUNT_SID: z.string().optional().default(""),
  TWILIO_AUTH_TOKEN: z.string().optional().default(""),
  TWILIO_FROM_NUMBER: z.string().optional().default(""),

  // WhatsApp
  WHATSAPP_PROVIDER: z.enum(["none", "meta"]).default("none"),
  WHATSAPP_ACCESS_TOKEN: z.string().optional().default(""),
  WHATSAPP_PHONE_NUMBER_ID: z.string().optional().default(""),

  // Vision
  VISION_PROVIDER: z.enum(["none", "openai"]).default("none"),
  VISION_API_KEY: z.string().optional().default(""),
});

export const env = envSchema.parse(process.env);
export type Env = z.infer<typeof envSchema>;
export default env;
