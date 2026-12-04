import { prisma } from "../../config/db";
import { ApiError } from "../../utils/ApiError";

const publicUserSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  trustScore: true,
  createdAt: true,
} as const;

export const usersService = {
  async getMe(userId: number) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: publicUserSelect,
    });
    if (!user) {
      throw new ApiError("user.notFound", "User not found", 404);
    }
    return user;
  },

  async updateMe(userId: number, input: { name?: string; email?: string }) {
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true } });
    if (!user) {
      throw new ApiError("user.notFound", "User not found", 404);
    }
    return prisma.user.update({
      where: { id: userId },
      data: input,
      select: publicUserSelect,
    });
  },
};