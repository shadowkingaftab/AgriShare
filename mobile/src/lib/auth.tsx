import React, { createContext, useContext, useEffect, useState } from "react";
import { api, User } from "./api";

type Ctx = {
  user: User|null; loading: boolean;
  requestOtp: (phone:string, purpose:"LOGIN"|"REGISTER") => Promise<any>;
  verifyOtp: (input:{phone:string;code:string;purpose:"LOGIN"|"REGISTER";name?:string;role?:"FARMER"|"OWNER"}) => Promise<void>;
  login: (email:string,password:string)=>Promise<void>; // legacy
  register:(body:{name:string;email:string;password:string;role:"FARMER"|"OWNER"})=>Promise<void>; // legacy
  logout:()=>Promise<void>; refresh:()=>Promise<void>;
};
const AuthContext = createContext<Ctx>(null as any);

export function AuthProvider({children}:{children:React.ReactNode}) {
  const [user,setUser]=useState<User|null>(null); const [loading,setLoading]=useState(true);
  const refresh = async ()=>{ try { const token = await api.getToken(); if(!token){ setUser(null); return;} setUser(await api.me()); } catch { await api.logout(); setUser(null);} finally { setLoading(false);} };
  useEffect(()=>{ refresh(); },[]);
  const requestOtp = async (phone:string, purpose:"LOGIN"|"REGISTER") => api.requestOtp({phone, purpose});
  const verifyOtp = async (input:{phone:string;code:string;purpose:"LOGIN"|"REGISTER";name?:string;role?:"FARMER"|"OWNER"}) => { const u = await api.verifyOtp(input); setUser(u); };
  const login = async (email:string,password:string)=>{ const u = await api.login({email,password}); setUser(u); };
  const register = async (body:{name:string;email:string;password:string;role:"FARMER"|"OWNER"})=>{ await api.register(body); await login(body.email, body.password); };
  const logout = async ()=>{ await api.logout(); setUser(null); };
  return <AuthContext.Provider value={{user,loading,requestOtp,verifyOtp,login,register,logout,refresh}}>{children}</AuthContext.Provider>;
}
export const useAuth = ()=> useContext(AuthContext);
