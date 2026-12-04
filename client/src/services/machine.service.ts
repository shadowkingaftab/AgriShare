import { apiRequest } from "./http";
import type { MachineSummary } from "./search.service";

export type MachineInput = {
  name: string;
  category: string;
  description?: string | null;
  dailyRate: number;
  isAvailable: boolean;
  latitude?: number;
  longitude?: number;
};

export const machineService = {
  getMyMachines: () => apiRequest<MachineSummary[]>("/machines/mine"),
  createMachine: (input: MachineInput) =>
    apiRequest<MachineSummary>("/machines", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  updateMachine: (id: number, input: Partial<MachineInput>) =>
    apiRequest<MachineSummary>(`/machines/${id}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    }),
  deleteMachine: (id: number) =>
    apiRequest<{ deleted: true }>(`/machines/${id}`, { method: "DELETE" }),
  updateAvailability: (id: number, isAvailable: boolean) =>
    apiRequest<MachineSummary>(`/machines/${id}/availability`, {
      method: "POST",
      body: JSON.stringify({ isAvailable }),
    }),
};