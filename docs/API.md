# API Reference

## Authentication

### POST /auth/register
- **Auth**: Public
- **Body**: `RegisterDTO` { name: string, email: string, password: string, role: 'FARMER' | 'OWNER' }
- **Response**: `UserDTO` { id: number, name: string | null, email: string, role: 'FARMER' | 'OWNER' | 'ADMIN', trustScore: number, createdAt: string }

### POST /auth/login
- **Auth**: Public
- **Body**: `LoginDTO` { email: string, password: string }
- **Response**: `{ token: string, user: UserDTO }`

### GET /auth/me
- **Auth**: User (any role)
- **Response**: `UserDTO`

## Users

### GET /users/me
- **Auth**: User
- **Response**: `UserDTO`

### PATCH /users/me
- **Auth**: User
- **Body**: Partial<{ name: string, email: string }>
- **Response**: `UserDTO`

## Machines

### POST /machines
- **Auth**: Owner
- **Body**: `MachineFormDTO` { name: string, category: 'TRACTOR' | 'HARVESTER' | 'SPRAYER' | 'PLOUGH' | 'SEEDER' | 'ROTAVATOR' | 'PUMP' | 'THRESHER' | 'OTHER', description: string | null, dailyRate: number, isAvailable: boolean }
- **Response**: `MachineSummaryDTO` { id: number, name: string, category: ..., ownerId: number, status: 'ACTIVE' | 'INACTIVE', imageUrl: string | null }

### GET /machines/mine
- **Auth**: Owner
- **Response**: `MachineSummaryDTO`[]

### PATCH /machines/:id
- **Auth**: Owner
- **Body**: Partial<`MachineFormDTO`>
- **Response**: `MachineSummaryDTO`

### DELETE /machines/:id
- **Auth**: Owner
- **Response**: `{ deleted: true }`

### POST /machines/:id/availability
- **Auth**: Owner
- **Body**: { isAvailable: boolean }
- **Response**: `MachineSummaryDTO`

## Search

### GET /search/suggest
- **Auth**: Public
- **Query**: { q: string, category?: 'TRACTOR' | 'HARVESTER' | 'SPRAYER' | 'PLOUGH' | 'SEEDER' | 'ROTAVATOR' | 'PUMP' | 'THRESHER' | 'OTHER' }
- **Response**: { machines: `MachineSummaryDTO`[] }

### GET /search
- **Auth**: Public
- **Query**: { latitude: number, longitude: number, radiusKm?: number, category?: string, status?: string }
- **Response**: { bookings: `BookingResponseDTO`[] }

## Bookings

### POST /bookings
- **Auth**: User (or Owner for own machines)
- **Body**: `BookingRequestDTO` { machineId: number, startTime: string, endTime: string, purpose: string | null }
- **Response**: `BookingResponseDTO`

### GET /bookings/mine
- **Auth**: User
- **Response**: `BookingResponseDTO`[]

### GET /bookings/requests
- **Auth**: Owner
- **Response**: `BookingResponseDTO`[]

### PATCH /bookings/:id/start
- **Auth**: User (booking owner)
- **Response**: `BookingResponseDTO`

### PATCH /bookings/:id/return
- **Auth**: User (booking owner)
- **Response**: `BookingResponseDTO`

### PATCH /bookings/:id/cancel
- **Auth**: User (booking owner)
- **Response**: `BookingResponseDTO`

## Wallet

### GET /wallet
- **Auth**: User
- **Response**: `WalletDTO`

### POST /wallet/topup
- **Auth**: User
- **Body**: `TopupDTO` { amount: number }
- **Response**: `WalletDTO`

## Ratings

### POST /ratings
- **Auth**: User (booking owner)
- **Body**: `RatingRequestDTO` { bookingId: number, rating: 1 | 2 | 3 | 4 | 5, comment: string | null }
- **Response**: `{ id: number, bookingId: number, rating: number, createdAt: string }`

## Admin

### GET /admin/overview
- **Auth**: Admin
- **Response**: { totalUsers: number, totalMachines: number, totalBookings: number, totalRevenue: number }

### GET /admin/users
- **Auth**: Admin
- **Response**: { users: `UserDTO`[] }

### POST /admin/users/:id/suspend
- **Auth**: Admin
- **Body**: { reason: string }
- **Response**: `{ suspended: true, reason: string }`

### POST /admin/users/:id/unsuspend
- **Auth**: Admin
- **Response**: `{ unsuspended: true }`

### GET /admin/penalties
- **Auth**: Admin
- **Response**: `PenaltyRuleDTO`[]

## Error Format

All errors return:
```json
{
  "error": {
    "code": "translation.key",
    "message": "Human readable message"
  }
}
```