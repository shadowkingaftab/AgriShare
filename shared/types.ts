/**
 * DTO types for AgriShare API.
 * Money fields are in paise (integer), typed as `number` with a comment.
 */

/** User response DTO */
export type UserDTO = {
  id: number
  name: string | null
  email: string
  role: 'FARMER' | 'OWNER' | 'ADMIN'
  trustScore: number
  createdAt: string
}

/** Login request DTO */
export type LoginDTO = {
  email: string
  password: string
}

/** Register request DTO */
export type RegisterDTO = {
  name: string
  email: string
  password: string
  role: 'FARMER' | 'OWNER'
}

/** Machine summary DTO */
export type MachineSummaryDTO = {
  id: number
  name: string
  category: 'TRACTOR' | 'HARVESTER' | 'SPRAYER' | 'PLOUGH' | 'SEEDER' | 'ROTAVATOR' | 'PUMP' | 'THRESHER' | 'OTHER'
  ownerId: number
  status: 'ACTIVE' | 'INACTIVE'
  imageUrl: string | null
}

/** Machine form DTO */
export type MachineFormDTO = {
  name: string
  category: 'TRACTOR' | 'HARVESTER' | 'SPRAYER' | 'PLOUGH' | 'SEEDER' | 'ROTAVATOR' | 'PUMP' | 'THRESHER' | 'OTHER'
  description: string | null
  dailyRate: number // paise per hour
  isAvailable: boolean
}

/** Booking request DTO */
export type BookingRequestDTO = {
  machineId: number
  startTime: string // ISO datetime
  endTime: string // ISO datetime
  purpose: string | null
}

/** Booking response DTO */
export type BookingResponseDTO = {
  id: number
  machineId: number
  BookerName: string
  startTime: string
  endTime: string
  status: 'PENDING' | 'CONFIRMED' | 'ACTIVE' | 'RETURNED' | 'LATE' | 'CANCELLED' | 'COMPLETED'
  totalPaid: number // paise
  lateFee: number // paise
}

/** Wallet response DTO */
export type WalletDTO = {
  id: number
  userId: number
  balance: number // paise
  totalTopup: number // paise
  totalSpent: number // paise
}

/** Topup request DTO */
export type TopupDTO = {
  amount: number // paise
}

/** Rating request DTO */
export type RatingRequestDTO = {
  bookingId: number
  rating: 1 | 2 | 3 | 4 | 5
  comment: string | null
}

/** Penalty rule DTO */
export type PenaltyRuleDTO = {
  type: 'LATE_RETURN' | 'DAMAGE' | 'NO_SHOW'
  amount: number // paise
  description: string
}

/** Error response DTO */
export type ErrorDTO = {
  error: {
    code: string
    message: string
  }
}