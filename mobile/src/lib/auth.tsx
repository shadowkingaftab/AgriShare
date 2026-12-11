import React, { createContext, useContext, useEffect, useState } from "react";
import { api, ApiError } from "./api";
import type { User } from "./api";

type Ctx = { user: User | null; loading: boolean; refresh: () => Promise<void>; login: (email:string,password:string)=>Promise<User>; register:(b:{name:string;email:string;password:string;role:"FARMER"|"OWNER"})=>Promise<User>; logout:()=>Promise<void>; };
const AuthContext = createContext<Ctx>(null as any);

export function AuthProvider({children}:{children:React.ReactNode}) {
  const [user,setUser]=useState<User|null>(null);
  const [loading,setLoading]=useState(true);
  const refresh = async () => {
    try { const token = await api.getToken(); if(token) setUser(await api.me()); else setUser(null); }
    catch(e){ if(e instanceof ApiError && e.status===401) { await api.logout(); setUser(null); } }
    finally { setLoading(false); }
  };
  useEffect(()=>{ void refresh(); },[]);
  const login = async (email:string,password:string)=>{ const u=await api.login({email,password}); setUser(u); return u; };
  const register = async (b:{name:string;email:string;password:string;role:"FARMER"|"OWNER"})=>{ await api.register(b); return login(b.email,b.password); };
  const logout = async ()=>{ await api.logout(); setUser(null); };
  return <AuthContext.Provider value={{user,loading,refresh,login,register,logout}}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
