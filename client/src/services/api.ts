import { axios } from "./api";

// Auth services - stubs
export const adminService = {
  getUsers: () => Promise.resolve({ data: [] }),
  suspendUser: () => Promise.resolve({ data: {} }),
  unsuspendUser: () => Promise.resolve({ data: {} }),
};

export const authService = {
  register: () => Promise.reject(new Error("NOT_IMPLEMENTED")),
  login: () => Promise.reject(new Error("NOT_IMPLEMENTED")),
  getMe: () => Promise.reject(new Error("NOT_IMPLEMENTED")),
};

// User services - stubs
export const userService = {
  getProfile: () => Promise.reject(new Error("NOT_IMPLEMENTED")),
  updateProfile: () => Promise.reject(new Error("NOT_IMPLEMENTED")),
};

// Machine services - stubs
export const machineService = {
  getMyMachines: () => Promise.resolve({ data: [] }),
  createMachine: () => Promise.reject(new Error("NOT_IMPLEMENTED")),
  updateMachine: () => Promise.reject(new Error("NOT_IMPLEMENTED")),
  deleteMachine: () => Promise.reject(new Error("NOT_IMPLEMENTED")),
};

// Search services - stubs
export const searchService = {
  suggest: () => Promise.resolve({ data: [] }),
  search: () => Promise.resolve({ data: [] }),
};

// Booking services - stubs
export const bookingService = {
  createBooking: () => Promise.reject(new Error("NOT_IMPLEMENTED")),
  getMyBookings: () => Promise.resolve({ data: [] }),
  getRequests: () => Promise.resolve({ data: [] }),
  startBooking: () => Promise.reject(new Error("NOT_IMPLEMENTED")),
  returnBooking: () => Promise.reject(new Error("NOT_IMPLEMENTED")),
  cancelBooking: () => Promise.reject(new Error("NOT_IMPLEMENTED")),
};

// Wallet services - stubs
export const walletService = {
  getWallet: () => Promise.reject(new Error("NOT_IMPLEMENTED")),
  topupWallet: () => Promise.reject(new Error("NOT_IMPLEMENTED")),
};

// Rating services - stubs
export const ratingService = {
  createRating: () => Promise.reject(new Error("NOT_IMPLEMENTED")),
};