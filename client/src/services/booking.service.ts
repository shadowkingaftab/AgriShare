import { apiRequest } from "./http";

export type Booking = {
  id: number;
  machineId: number;
  machineName: string;
  machineOwnerId: number;
  machineOwnerName: string | null;
  BookerName: string;
  startTime: string;
  endTime: string;
  purpose: string | null;
  status: "PENDING" | "REJECTED" | "CONFIRMED" | "ACTIVE" | "LATE" | "CANCELLED" | "COMPLETED";
  totalPaid: number;
  lateFee: number;
  createdAt: string;
};

export const bookingService = {
  createBooking: (input: {
    machineId: number;
    startTime: string;
    endTime: string;
    purpose?: string | null;
  }) =>
    apiRequest<Booking>("/bookings", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  getMyBookings: () => apiRequest<Booking[]>("/bookings/mine"),
  getRequests: () => apiRequest<Booking[]>("/bookings/requests"),
  acceptBooking: (id: number) =>
    apiRequest<Booking>(`/bookings/${id}/accept`, { method: "PATCH" }),
  rejectBooking: (id: number) =>
    apiRequest<Booking>(`/bookings/${id}/reject`, { method: "PATCH" }),
  startBooking: (id: number) =>
    apiRequest<Booking>(`/bookings/${id}/start`, { method: "PATCH" }),
  returnBooking: (id: number) =>
    apiRequest<Booking>(`/bookings/${id}/return`, { method: "PATCH" }),
  cancelBooking: (id: number) =>
    apiRequest<Booking>(`/bookings/${id}/cancel`, { method: "PATCH" }),
};