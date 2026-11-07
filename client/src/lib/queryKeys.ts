/**
 * Query keys factory for React Query.
 * Each key maps to a resource for caching and invalidation.
 */

export const queryKeys = {
  users: () => ["users"],
  user: (id: number) => ["user", id],
  machines: () => ["machines"],
  machine: (id: number) => ["machine", id],
  bookings: () => ["bookings"],
  booking: (id: number) => ["booking", id],
  wallet: () => ["wallet"],
  ratings: () => ["ratings"],
  penalties: () => ["penalties"],
};