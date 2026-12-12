export type User = { id: number; name: string | null; email?: string | null; phone?: string | null; phoneVerifiedAt?: string | null; role: "FARMER" | "OWNER" | "ADMIN"; trustScore: number; createdAt: string };
export type Machine = { id: number; name: string; category: string; description?: string | null; dailyRate: number; ownerId: number; ownerName: string | null; ownerTrustScore: number; status: "ACTIVE" | "INACTIVE"; imageUrl: string | null; location: { latitude: number; longitude: number } | null; distanceKm?: number; ratingCount?: number; rankingScore?: number };
export type Booking = { id: number; machineId: number; machineName: string; machineOwnerId: number; machineOwnerName: string | null; BookerName: string; startTime: string; endTime: string; purpose: string | null; status: string; totalPaid: number; lateFee: number; createdAt: string };
export type Wallet = { id: number; userId: number; balance: number; totalTopup: number; totalSpent: number; ledger?: { id: number; type: string; amount: number; description: string | null; createdAt: string }[] };
export type SearchResponse = { machines: Machine[]; total?: number; page?: number; limit?: number; hasMore?: boolean };
export type OtpRequestResult = { ok:boolean; phone:string; purpose:"LOGIN"|"REGISTER"; expiresInSeconds:number; resendAfterSeconds:number; provider:string; delivery:string; devMode:boolean };

const API = (import.meta.env.VITE_API_URL?.trim() || (import.meta.env.DEV ? "http://localhost:3000" : "")).replace(/\/+$/, "");
export class ApiError extends Error { status: number; code?: string; constructor(message: string, status: number, code?: string){ super(message); this.status=status; this.code=code; } }

async function req<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!API) throw new Error("VITE_API_URL is not configured.");
  const headers = new Headers(init.headers);
  if (init.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  const token = localStorage.getItem("agrishare_token");
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const res = await fetch(`${API}${path}`, { ...init, headers });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const msg = data?.error?.message || "Request failed";
    const code = data?.error?.code;
    throw new ApiError(msg, res.status, code);
  }
  return data as T;
}

export const api = {
  register: (body: {name:string;email:string;password:string;role:"FARMER"|"OWNER"}) => req<User>("/auth/register", {method:"POST", body: JSON.stringify(body)}),
  login: async (body: {email:string;password:string}) => { const r = await req<{token:string;user:User}>("/auth/login",{method:"POST",body:JSON.stringify(body)}); localStorage.setItem("agrishare_token", r.token); return r.user; },
  requestOtp: (body:{phone:string;purpose:"LOGIN"|"REGISTER"}) => req<OtpRequestResult>("/auth/otp/request",{method:"POST",body:JSON.stringify(body)}),
  verifyOtp: async (body:{phone:string;code:string;purpose:"LOGIN"|"REGISTER";name?:string;role?:"FARMER"|"OWNER"}) => { const r = await req<{token:string;user:User}>("/auth/otp/verify",{method:"POST",body:JSON.stringify(body)}); localStorage.setItem("agrishare_token", r.token); return r.user; },
  me: () => req<User>("/auth/me"),
  logout: () => { localStorage.removeItem("agrishare_token"); },
  search: (p: Record<string, string|number|undefined>) => { const q=new URLSearchParams(); Object.entries(p).forEach(([k,v])=>{ if(v!==undefined && v!=="") q.set(k,String(v)); }); const s=q.toString(); return req<SearchResponse>(`/search${s?`?${s}`:""}`); },
  myMachines: () => req<Machine[]>("/machines/mine"),
  getMachine: (id:number) => req<Machine>(`/machines/${id}`),
  createMachine: (body: any) => req<Machine>("/machines", {method:"POST", body: JSON.stringify(body)}),
  updateMachine: (id:number, body:any) => req<Machine>(`/machines/${id}`, {method:"PATCH", body: JSON.stringify(body)}),
  deleteMachine: (id:number) => req<{deleted:boolean}>(`/machines/${id}`, {method:"DELETE"}),
  createBooking: (body: {machineId:number;startTime:string;endTime:string;purpose?:string}) => req<Booking>("/bookings", {method:"POST", body: JSON.stringify(body)}),
  myBookings: () => req<Booking[]>("/bookings/mine"),
  bookingRequests: () => req<Booking[]>("/bookings/requests"),
  acceptBooking: (id:number) => req<Booking>(`/bookings/${id}/accept`, {method:"PATCH"}),
  rejectBooking: (id:number) => req<Booking>(`/bookings/${id}/reject`, {method:"PATCH"}),
  startBooking: (id:number) => req<Booking>(`/bookings/${id}/start`, {method:"PATCH"}),
  returnBooking: (id:number) => req<Booking>(`/bookings/${id}/return`, {method:"PATCH"}),
  cancelBooking: (id:number) => req<Booking>(`/bookings/${id}/cancel`, {method:"PATCH"}),
  wallet: () => req<Wallet>("/wallet"),
  topup: (amount:number) => req<Wallet>("/wallet/topup", {method:"POST", body: JSON.stringify({amount})}),
  adminOverview: () => req<{totalUsers:number;totalMachines:number;totalBookings:number;totalRevenue:number}>("/admin/overview"),
  adminUsers: () => req<{users:User[]}>("/admin/users"),
  paymentStatus: () => req<{provider:string;configured:boolean;message:string}>("/payments/status"),
  pricingSuggest: (body:any) => req<any>("/pricing/suggest", {method:"POST", body: JSON.stringify(body)}),
};
export function formatRupees(paise:number){ return new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(paise/100); }
export function formatDateTime(iso:string){ return new Date(iso).toLocaleString("en-IN",{dateStyle:"medium", timeStyle:"short"}); }
export function categoryLabel(c:string){ return c.toLowerCase().replace(/_/g," ").replace(/\b\w/g,m=>m.toUpperCase()); }
export function machineImage(category:string, imageUrl?:string|null){ if(imageUrl) return imageUrl; const map:Record<string,string>={TRACTOR:"/images/machines/tractor.svg",HARVESTER:"/images/machines/harvester.svg",SPRAYER:"/images/machines/sprayer.svg",ROTAVATOR:"/images/machines/rotavator.svg",SEEDER:"/images/machines/seeder.svg",PLOUGH:"/images/machines/plough.svg",PUMP:"/images/machines/pump.svg"}; return map[category]||"/images/machines/equipment.svg"; }
