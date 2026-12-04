export const bookingService = {
  createBooking: () => Promise.reject(new Error("NOT_IMPLEMENTED")),
  getMyBookings: () => Promise.resolve({ data: [] }),
  getRequests: () => Promise.resolve({ data: [] }),
  startBooking: () => Promise.reject(new Error("NOT_IMPLEMENTED")),
  returnBooking: () => Promise.reject(new Error("NOT_IMPLEMENTED")),
  cancelBooking: () => Promise.reject(new Error("NOT_IMPLEMENTED")),
};