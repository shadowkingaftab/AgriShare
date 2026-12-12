import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../../config/db";
import { env } from "../../config/env";
import { ApiError } from "../../utils/ApiError";
import { otpAuthService } from "./otp-service";

export const DEMO_ADMIN_EMAIL = "demo.admin@agrishare.local";
const DEMO_ADMIN_PASSWORD = "AgriShareDemo!2026";
const DEMO_ADMIN_NAME = "AgriShare Demo Admin";
const DEMO_INITIAL_BALANCE_PAISE = 10_000_000; // ₹1,00,000
const DEMO_LEDGER_DESCRIPTION = "DEMO_CREDIT: initial demo wallet balance";

const publicUserSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  trustScore: true,
  createdAt: true,
} as const;

const toPublicUser = (user: any) => ({
  id: user.id,
  name: user.name ?? null,
  email: user.email ?? null,
  phone: user.phone ?? null,
  phoneVerifiedAt: user.phoneVerifiedAt ?? null,
  role: user.role,
  trustScore: user.trustScore,
  createdAt: user.createdAt,
});

const createToken = (user: { id: number; role: "FARMER" | "OWNER" | "ADMIN" }) =>
  jwt.sign({ role: user.role }, env.JWT_SECRET, {
    subject: String(user.id),
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"],
  });

const db = prisma as any;

export async function ensureDemoAdmin(tx: any) {
  const existing = await tx.user.findUnique({ where: { email: DEMO_ADMIN_EMAIL } });
  const passwordHash = await bcrypt.hash(DEMO_ADMIN_PASSWORD, 12);
  let user = existing;
  if (!user) {
    user = await tx.user.create({
      data: {
        name: DEMO_ADMIN_NAME,
        email: DEMO_ADMIN_EMAIL,
        passwordHash,
        role: "ADMIN",
        trustScore: 5,
      },
    });
  } else {
    user = await tx.user.update({
      where: { id: user.id },
      data: { name: DEMO_ADMIN_NAME, role: "ADMIN", suspendedAt: null },
    });
  }

  let wallet = await tx.wallet.findUnique({ where: { userId: user.id } });
  if (!wallet) {
    wallet = await tx.wallet.create({ data: { userId: user.id, balance: 0, totalTopup: 0, totalSpent: 0 } });
  }

  const existingCredit = await tx.ledgerEntry.findFirst({
    where: { walletId: wallet.id, description: DEMO_LEDGER_DESCRIPTION },
  });
  if (!existingCredit) {
    await tx.wallet.update({
      where: { id: wallet.id },
      data: { balance: { increment: DEMO_INITIAL_BALANCE_PAISE }, totalTopup: { increment: DEMO_INITIAL_BALANCE_PAISE } },
    });
    await tx.ledgerEntry.create({
      data: {
        walletId: wallet.id,
        type: "TOPUP",
        amount: DEMO_INITIAL_BALANCE_PAISE,
        description: DEMO_LEDGER_DESCRIPTION,
      },
    });
  }

  return tx.user.findUnique({
    where: { id: user.id },
    select: { ...publicUserSelect, phone: true, phoneVerifiedAt: true, suspendedAt: true },
  });
}

export const authService = {
  async register(input: {
    name: string;
    email: string;
    password: string;
    role: "FARMER" | "OWNER";
  }) {
    const passwordHash = await bcrypt.hash(input.password, 12);
    const user = await prisma.$transaction(async (transaction) => {
      const createdUser = await (transaction as any).user.create({
        data: {
          name: input.name,
          email: input.email,
          passwordHash,
          role: input.role,
          wallets: { create: {} },
        },
        select: publicUserSelect,
      });
      return createdUser;
    });

    return toPublicUser(user);
  },

  async login(email: string, password: string) {
    const user = await db.user.findUnique({
      where: { email },
      select: {
        ...publicUserSelect,
        passwordHash: true,
        suspendedAt: true,
        phone: true,
        phoneVerifiedAt: true,
      },
    });

    if (!user || !user.passwordHash || !(await bcrypt.compare(password, user.passwordHash))) {
      throw new ApiError("auth.invalidCredentials", "Invalid email or password", 401);
    }
    if (user.suspendedAt) {
      throw new ApiError("auth.suspended", "This account is suspended", 403);
    }

    const { passwordHash: _passwordHash, suspendedAt: _suspendedAt, ...publicUser } = user;
    return { token: createToken(user), user: toPublicUser(publicUser) };
  },

  async demoLogin() {
    if (!env.DEMO_MODE) {
      throw new ApiError("demo.disabled", "Demo mode is not enabled on this server.", 403);
    }
    const user = await prisma.$transaction(async (tx) => ensureDemoAdmin(tx as any));
    if (!user) throw new ApiError("demo.unavailable", "Demo account unavailable.", 500);
    const { suspendedAt: _suspendedAt, ...publicUser } = user as any;
    return { token: createToken(user as any), user: toPublicUser(publicUser), demo: true };
  },

  async verifyOtp(input: { phone: string; code: string; purpose: "LOGIN" | "REGISTER"; name?: string; role?: "FARMER" | "OWNER" }) {
    const user = await otpAuthService.verifyOtp(input);
    if ((user as any).suspendedAt) {
      throw new ApiError("auth.suspended", "This account is suspended", 403);
    }
    const publicUser = await db.user.findUnique({ where: { id: user.id }, select: { ...publicUserSelect, phone: true, phoneVerifiedAt: true } });
    if (!publicUser) throw new ApiError("user.notFound", "User not found", 404);
    return { token: createToken(user as any), user: toPublicUser(publicUser) };
  },

  async getMe(userId: number) {
    const user = await db.user.findUnique({
      where: { id: userId },
      select: { ...publicUserSelect, suspendedAt: true, phone: true, phoneVerifiedAt: true },
    });
    if (!user) {
      throw new ApiError("user.notFound", "User not found", 404);
    }
    if (user.suspendedAt) {
      throw new ApiError("auth.suspended", "This account is suspended", 403);
    }
    const { suspendedAt: _suspendedAt, ...publicUser } = user;
    return toPublicUser(publicUser);
  },
};
