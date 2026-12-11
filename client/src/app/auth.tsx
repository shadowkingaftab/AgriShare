import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { api, ApiError } from "../lib/api";
import type { User } from "../lib/api";

type AuthCtx = { user: User | null; loading: boolean; refresh: () => Promise<void>; logout: () => void; setUser: (u:User|null)=>void };
const Ctx = createContext<AuthCtx>(null as any);
export function AuthProvider({children}:{children:ReactNode}){
  const [user,setUser]=useState<User|null>(null);
  const [loading,setLoading]=useState(true);
  const refresh = async ()=>{ try{ if(localStorage.getItem("agrishare_token")) setUser(await api.me()); else setUser(null);} catch(e){ if(e instanceof ApiError && e.status===401) { api.logout(); setUser(null);} } finally{ setLoading(false);} };
  useEffect(()=>{ void refresh(); },[]);
  const logout=()=>{ api.logout(); setUser(null); };
  return <Ctx.Provider value={{user,loading,refresh,logout,setUser}}>{children}</Ctx.Provider>;
}
export const useAuth=()=>useContext(Ctx);
