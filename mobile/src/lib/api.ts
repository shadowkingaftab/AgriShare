import AsyncStorage from "@react-native-async-storage/async-storage";

export type User = { id:number; name:string|null; email:string; role:"FARMER"|"OWNER"|"ADMIN"; trustScore:number; createdAt:string };
export type Machine = { id:number; name:string; category:string; description?:string|null; dailyRate:number; ownerId:number; ownerName:string|null; ownerTrustScore:number; status:"ACTIVE"|"INACTIVE"; imageUrl:string|null; location:{latitude:number;longitude:number}|null; distanceKm?:number };

const BASE = (process.env.EXPO_PUBLIC_API_URL || "http://10.0.2.2:3000").replace(/\/+$/, "");
const TOKEN_KEY = "agrishare_token";

export class ApiError extends Error { status:number; constructor(message:string,status:number){ super(message); this.status=status; } }

async function req<T>(path:string, init:RequestInit={}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has("Content-Type")) headers.set("Content-Type","application/json");
  const token = await AsyncStorage.getItem(TOKEN_KEY);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const res = await fetch(`${BASE}${path}`, { ...init, headers });
  const data = await res.json().catch(()=>null);
  if (!res.ok) throw new ApiError(data?.error?.message || "Request failed", res.status);
  return data as T;
}

export const api = {
  getToken: () => AsyncStorage.getItem(TOKEN_KEY),
  logout: async () => { await AsyncStorage.removeItem(TOKEN_KEY); },
  login: async (body:{email:string;password:string}) => { const r = await req<{token:string;user:User}>("/auth/login",{method:"POST",body:JSON.stringify(body)}); await AsyncStorage.setItem(TOKEN_KEY, r.token); return r.user; },
  register: (body:{name:string;email:string;password:string;role:"FARMER"|"OWNER"}) => req<User>("/auth/register",{method:"POST",body:JSON.stringify(body)}),
  me: () => req<User>("/auth/me"),
  search: (p:Record<string,string|number|undefined>) => { const q=new URLSearchParams(); Object.entries(p).forEach(([k,v])=>{ if(v!==undefined && v!=="") q.set(k,String(v)); }); const s=q.toString(); return req<{machines:Machine[]}>(`/search${s?`?${s}`:""}`); },
  machine: (id:number) => req<Machine>(`/machines/${id}`),
  myBookings: () => req<any[]>("/bookings/mine"),
  bookingRequests: () => req<any[]>("/bookings/requests"),
  createBooking: (body:any) => req<any>("/bookings",{method:"POST",body:JSON.stringify(body)}),
  acceptBooking: (id:number) => req<any>(`/bookings/${id}/accept`,{method:"PATCH"}),
  rejectBooking: (id:number) => req<any>(`/bookings/${id}/reject`,{method:"PATCH"}),
  myMachines: () => req<Machine[]>("/machines/mine"),
  createMachine: (body:any) => req<Machine>("/machines",{method:"POST",body:JSON.stringify(body)}),
  wallet: () => req<any>("/wallet"),
  pricingSuggest: (body:any) => req<any>("/pricing/suggest",{method:"POST",body:JSON.stringify(body)}),
};
export function formatRupees(paise:number){ return `₹${Math.round(paise/100).toLocaleString("en-IN")}`; }
export function categoryLabel(c:string){ return c.toLowerCase().replace(/_/g," ").replace(/\b\w/g,m=>m.toUpperCase()); }
