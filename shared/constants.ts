export const ROLES = ['FARMER', 'OWNER', 'ADMIN'] as const

export const MACHINE_CATEGORIES = [
  'TRACTOR',
  'HARVESTER',
  'SPRAYER',
  'PLOUGH',
  'SEEDER',
  'ROTAVATOR',
  'PUMP',
  'THRESHER',
  'OTHER',
] as const

export const BOOKING_STATUSES = ['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'REJECTED'] as const

export const PENALTY_VALUES = {
  LATE_RETURN: 500,
  DAMAGE: 1000,
  CANCELLATION: 200,
} as const

export const LANGUAGES = ['en', 'hi', 'kn', 'mr', 'ta', 'te'] as const