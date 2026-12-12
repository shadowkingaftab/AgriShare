import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../../config/db";
import { env } from "../../config/env";
import { ApiError } from "../../utils/ApiError";
import { otpAuthService } from "./otp-service";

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
