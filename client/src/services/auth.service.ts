import { apiRequest } from "./http";

export type User = {
  id: number;
  name: string | null;
  email: string;
  role: "FARMER" | "OWNER" | "ADMIN";
  trustScore: number;
  createdAt: string;
};

export const authService = {
  register: (input: {
    name: string;
    email: string;
    password: string;
    role: "FARMER" | "OWNER";
  }) =>
    apiRequest<User>("/auth/register", {
      method: "POST",
      body: JSON.stringify(input),
    }),

  async login(input: { email: string; password: string }) {
    const result = await apiRequest<{ token: string; user: User }>("/auth/login", {
      method: "POST",
      body: JSON.stringify(input),
    });
    localStorage.setItem("agrishare_token", result.token);
    return result.user;
  },

  getMe: () => apiRequest<User>("/auth/me"),

  logout() {
    localStorage.removeItem("agrishare_token");
  },
};