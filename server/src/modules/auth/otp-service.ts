import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { prisma } from "../../config/db";
import { env } from "../../config/env";
import { ApiError } from "../../utils/ApiError";
import { getSmsProvider } from "../../integrations/sms";

const OTP_TTL_MS = 10 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;
const MAX_ATTEMPTS = 5;
const MAX_OTPS_PER_WINDOW = 5;
const WINDOW_MS = 15 * 60 * 1000;

const normalizePhone = (phone: string) => {
  const trimmed = phone.trim().replace(/[\s-]/g, "");
  if (/^\+91\d{10}$/.test(trimmed)) return trimmed;
  if (/^[6-9]\d{9}$/.test(trimmed)) return `+91${trimmed}`;
  if (/^91[6-9]\d{9}$/.test(trimmed)) return `+${trimmed}`;
  throw new ApiError("auth.invalidPhone", "Enter a valid Indian mobile number.", 400);
};

const hashOtp = (phone: string, code: string) =>
  crypto.createHash("sha256").update(`${phone}:${code}:${env.JWT_SECRET}`).digest("hex");

const randomCode = () => String(crypto.randomInt(100000, 1000000));

const db = prisma as any;

export const otpAuthService = {
  normalizePhone,

  async requestOtp(input: { phone: string; purpose: "LOGIN" | "REGISTER" }) {
    const phone = normalizePhone(input.phone);
    const now = new Date();
    const windowStart = new Date(now.getTime() - WINDOW_MS);

    const recentCount = await db.otpCode.count({
      where: { phone, createdAt: { gte: windowStart } },
    });
    if (recentCount >= MAX_OTPS_PER_WINDOW) {
      throw new ApiError("auth.otpRateLimited", "Too many OTP requests. Please wait and try again later.", 429);
    }

    const latest = await db.otpCode.findFirst({
      where: { phone, purpose: input.purpose, consumedAt: null },
      orderBy: { createdAt: "desc" },
    });
    if (latest && now.getTime() - latest.createdAt.getTime() < RESEND_COOLDOWN_MS) {
      throw new ApiError("auth.otpCooldown", "Please wait before requesting another OTP.", 429);
    }

    const code = (env.SMS_PROVIDER === "dev" && env.DEV_OTP_CODE && /^\d{6}$/.test(env.DEV_OTP_CODE))
      ? env.DEV_OTP_CODE
      : randomCode();
    const codeHash = hashOtp(phone, code);
    const expiresAt = new Date(now.getTime() + OTP_TTL_MS);

    await db.otpCode.create({
      data: {
        phone,
        codeHash,
        purpose: input.purpose,
        expiresAt,
        attempts: 0,
        maxAttempts: MAX_ATTEMPTS,
      },
    });

    const provider = getSmsProvider();
    const send = await provider.sendOtp(phone, code);

    if (!send.delivered) {
      // Do not expose OTP. Mark as not delivered by surfacing a clear error.
      throw new ApiError(
        "auth.otpDeliveryFailed",
        send.message || "OTP could not be delivered.",
        503,
      );
    }

    return {
      ok: true,
      phone,
      purpose: input.purpose,
      expiresInSeconds: Math.floor(OTP_TTL_MS / 1000),
      resendAfterSeconds: Math.floor(RESEND_COOLDOWN_MS / 1000),
      provider: send.provider,
      // Never include OTP. dev mode is explicitly labeled by provider/config.
      delivery: send.message,
      devMode: env.SMS_PROVIDER === "dev",
    };
  },

  async verifyOtp(input: { phone: string; code: string; purpose: "LOGIN" | "REGISTER"; name?: string; role?: "FARMER" | "OWNER" }) {
    const phone = normalizePhone(input.phone);
    const code = input.code.trim();
    if (!/^\d{6}$/.test(code)) {
      throw new ApiError("auth.invalidOtp", "Enter the 6-digit OTP.", 400);
    }

    const record = await db.otpCode.findFirst({
      where: { phone, purpose: input.purpose, consumedAt: null },
      orderBy: { createdAt: "desc" },
    });
    if (!record) {
      throw new ApiError("auth.invalidOtp", "OTP not found or expired. Request a new OTP.", 400);
    }
    if (record.expiresAt.getTime() < Date.now()) {
      throw new ApiError("auth.otpExpired", "OTP has expired. Request a new OTP.", 400);
    }
    if (record.attempts >= record.maxAttempts) {
      throw new ApiError("auth.otpAttemptsExceeded", "Too many incorrect attempts. Request a new OTP.", 429);
    }

    const ok = record.codeHash === hashOtp(phone, code);
    if (!ok) {
      await db.otpCode.update({
        where: { id: record.id },
        data: { attempts: { increment: 1 } },
      });
      throw new ApiError("auth.invalidOtp", "Incorrect OTP.", 400);
    }

    const result = await prisma.$transaction(async (tx: any) => {
      await tx.otpCode.update({ where: { id: record.id }, data: { consumedAt: new Date() } });
      await tx.otpCode.updateMany({
        where: { phone, purpose: input.purpose, consumedAt: null, id: { not: record.id } },
        data: { consumedAt: new Date() },
      });

      let user = await tx.user.findFirst({ where: { phone } });
      if (!user && input.purpose === "REGISTER") {
        const name = input.name?.trim();
        const role = input.role;
        if (!name) throw new ApiError("auth.nameRequired", "Name is required.", 400);
        if (role !== "FARMER" && role !== "OWNER") throw new ApiError("auth.roleRequired", "Select Farmer or Owner.", 400);
        user = await tx.user.create({
          data: {
            name,
            phone,
            role,
            email: `${phone.replace('+','')}@phone.agrishare.local`,
            passwordHash: await bcrypt.hash(crypto.randomBytes(32).toString("hex"), 12),
            phoneVerifiedAt: new Date(),
            wallets: { create: {} },
          },
        });
      } else if (!user) {
        throw new ApiError("auth.accountNotFound", "No account found for this phone number. Please register first.", 404);
      } else {
        if (!user.phoneVerifiedAt) {
          user = await tx.user.update({ where: { id: user.id }, data: { phoneVerifiedAt: new Date() } });
        }
      }
      return user;
    });

    return result;
  },
};
