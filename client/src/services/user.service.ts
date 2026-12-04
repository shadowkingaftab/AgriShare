import { apiRequest } from "./http";
import type { User } from "./auth.service";

export const userService = {
  getProfile: () => apiRequest<User>("/users/me"),
  updateProfile: (input: { name?: string; email?: string }) =>
    apiRequest<User>("/users/me", {
      method: "PATCH",
      body: JSON.stringify(input),
    }),
};