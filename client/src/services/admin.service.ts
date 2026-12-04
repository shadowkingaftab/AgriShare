import { apiRequest } from "./http";
import type { User } from "./auth.service";

export const adminService = {
  getOverview: () =>
    apiRequest<{
      totalUsers: number;
      totalMachines: number;
      totalBookings: number;
      totalRevenue: number;
    }>("/admin/overview"),
  getUsers: () => apiRequest<{ users: User[] }>("/admin/users"),
  suspendUser: (id: number, reason: string) =>
    apiRequest<{ suspended: true; reason: string }>(`/admin/users/${id}/suspend`, {
      method: "POST",
      body: JSON.stringify({ reason }),
    }),
  unsuspendUser: (id: number) =>
    apiRequest<{ unsuspended: true }>(`/admin/users/${id}/unsuspend`, {
      method: "POST",
    }),
  getPenalties: () => apiRequest<unknown[]>("/admin/penalties"),
};