import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  password: z.string().min(8).max(72),
  role: z.enum(["FARMER", "OWNER"]),
});

export const loginSchema = z.object({
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  password: z.string().min(1).max(72),
});

const phoneSchema = z.string().trim().min(10).max(16);

export const otpRequestSchema = z.object({
  phone: phoneSchema,
  purpose: z.enum(["LOGIN", "REGISTER"]),
});

export const otpVerifySchema = z.object({
  phone: phoneSchema,
  code: z.string().trim().regex(/^\d{6}$/, "OTP must be 6 digits"),
  purpose: z.enum(["LOGIN", "REGISTER"]),
  name: z.string().trim().min(1).max(100).optional(),
  role: z.enum(["FARMER", "OWNER"]).optional(),
});
