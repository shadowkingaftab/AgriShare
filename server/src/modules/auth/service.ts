import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../../config/db";
import { env } from "../../config/env";
import { ApiError } from "../../utils/ApiError";

const publicUserSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  trustScore: true,
  createdAt: true,
} as const;

const createToken = (user: { id: number; role: "FARMER" | "OWNER" | "ADMIN" }) =>
  jwt.sign({ role: user.role }, env.JWT_SECRET, {
    subject: String(user.id),
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"],
  });

export const authService = {
  async register(input: {
    name: string;
    email: string;
    password: string;
    role: "FARMER" | "OWNER";
  }) {
    const passwordHash = await bcrypt.hash(input.password, 12);
    const user = await prisma.$transaction(async (transaction) => {
      const createdUser = await transaction.user.create({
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

    return user;
  },

  async login(email: string, password: string) {
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        ...publicUserSelect,
        passwordHash: true,
        suspendedAt: true,
      },
    });

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      throw new ApiError("auth.invalidCredentials", "Invalid email or password", 401);
    }
    if (user.suspendedAt) {
      throw new ApiError("auth.suspended", "This account is suspended", 403);
    }

    const { passwordHash: _passwordHash, suspendedAt: _suspendedAt, ...publicUser } = user;
    return { token: createToken(user), user: publicUser };
  },

  async getMe(userId: number) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { ...publicUserSelect, suspendedAt: true },
    });
    if (!user) {
      throw new ApiError("user.notFound", "User not found", 404);
    }
    if (user.suspendedAt) {
      throw new ApiError("auth.suspended", "This account is suspended", 403);
    }
    const { suspendedAt: _suspendedAt, ...publicUser } = user;
    return publicUser;
  },
};
