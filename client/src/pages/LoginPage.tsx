import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { api } from "../lib/api";
import { useAuth } from "../app/auth";

export function LoginPage() {
  const { t } = useTranslation();
  const nav = useNavigate();
  const { setUser } = useAuth();
  const [mode, setMode] = useState<"login"|"register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"FARMER"|"OWNER">("FARMER");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setError("");
    try {
      if (mode === "register") await api.register({ name, email, password, role });
      const user = await api.login({ email, password });
      setUser(user);
      nav(user.role === "ADMIN" ? "/admin" : user.role === "OWNER" ? "/owner" : "/dashboard");
    } catch (e:any) { setError(e?.message || "Authentication failed"); }
    finally { setBusy(false); }
  };

  return (
    <div className="page-pad">
      <div className="container">
        <div className="auth-card">
          <p className="eyebrow">ACCOUNT</p>
          <h1 className="section-title" style={{fontSize:"2rem"}}>{mode==="login" ? t("booking.signIn") : t("booking.createAccount")}</h1>
          <p className="muted">Phone OTP sign-in is the production target. SMS provider is not configured in this environment, so this build uses secure email/password authentication against the real backend.</p>
          <div className="notice" style={{marginTop:16}}>
            <strong>Phone OTP status:</strong> not configured. Set SMS provider credentials and enable OTP endpoints before using phone login in production. No fake OTP is accepted.
          </div>
          <form className="form-stack" onSubmit={submit}>
            {mode==="register" && <label>{t("booking.name")}<input value={name} onChange={e=>setName(e.target.value)} required /></label>}
            {mode==="register" && <label>Account type
              <select value={role} onChange={e=>setRole(e.target.value as any)}>
                <option value="FARMER">Farmer (rent equipment)</option>
                <option value="OWNER">Owner (list equipment)</option>
              </select>
            </label>}
            <label>{t("booking.email")}<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required /></label>
            <label>{t("booking.password")}<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required minLength={mode==="register"?8:1} /></label>
            {error && <div className="error" role="alert">{error}</div>}
            <button className="btn btn-primary" disabled={busy} type="submit">{busy?"Please wait...":(mode==="login"?"Sign in":"Create account")}</button>
          </form>
          <p style={{marginTop:16}}>
            <button className="btn btn-secondary" type="button" onClick={()=>{setMode(mode==="login"?"register":"login"); setError("");}}>
              {mode==="login" ? "New here? Create an account" : "Already have an account? Sign in"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
