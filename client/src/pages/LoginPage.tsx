import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { api } from "../lib/api";
import { useAuth } from "../app/auth";

export function LoginPage() {
  const { t } = useTranslation();
  const nav = useNavigate();
  const loc = useLocation() as any;
  const { refresh } = useAuth();
  const [purpose, setPurpose] = useState<"LOGIN"|"REGISTER">("LOGIN");
  const [step, setStep] = useState<"phone"|"otp">("phone");
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<"FARMER"|"OWNER">("FARMER");
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const sendOtp = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setBusy(true); setError(""); setMsg("");
    try {
      const r = await api.requestOtp({ phone, purpose });
      setMsg(`${r.delivery}${r.devMode ? " (DEV mode - not real SMS)" : ""}`);
      setStep("otp");
    } catch (err:any) { setError(err?.message || "Could not send OTP."); }
    finally { setBusy(false); }
  };

  const verify = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setError("");
    try {
      await api.verifyOtp({ phone, code, purpose, name: purpose==="REGISTER"?name:undefined, role: purpose==="REGISTER"?role:undefined });
      await refresh();
      nav(loc.state?.from?.pathname || "/dashboard");
    } catch (err:any) { setError(err?.message || "Verification failed."); }
    finally { setBusy(false); }
  };

  return (
    <div className="page-pad">
      <div className="container" style={{maxWidth:760}}>
        <p className="eyebrow">{t("auth.welcome")}</p>
        <h1 className="section-title">Sign in with phone OTP</h1>
        <p className="muted">Use your Indian mobile number. Real SMS OTP is used when the server SMS provider is configured. No fake OTP is accepted.</p>
        <div className="notice" style={{marginTop:16}}>
          <strong>OTP status:</strong> {msg || "Real SMS requires server configuration (SMS_PROVIDER=twilio + TWILIO_* credentials). In local dev only, SMS_PROVIDER=dev can be used (explicitly labeled)."}
        </div>

        <div className="auth-grid" style={{marginTop:24}}>
          <div className="panel">
            <div className="row" style={{marginBottom:12}}>
              <button className={`btn ${purpose==="LOGIN"?"btn-primary":"btn-secondary"}`} type="button" onClick={()=>{setPurpose("LOGIN"); setStep("phone"); setError("");}}>Sign in</button>
              <button className={`btn ${purpose==="REGISTER"?"btn-primary":"btn-secondary"}`} type="button" onClick={()=>{setPurpose("REGISTER"); setStep("phone"); setError("");}}>Create account</button>
            </div>

            {step==="phone" ? (
              <form onSubmit={sendOtp} className="form">
                <label className="field">Mobile number
                  <input value={phone} onChange={e=>setPhone(e.target.value)} placeholder="+91 9876543210" required />
                </label>
                {purpose==="REGISTER" && <>
                  <label className="field">Full name
                    <input value={name} onChange={e=>setName(e.target.value)} required />
                  </label>
                  <label className="field">Role
                    <select value={role} onChange={e=>setRole(e.target.value as any)}>
                      <option value="FARMER">Farmer (rent equipment)</option>
                      <option value="OWNER">Owner (list equipment)</option>
                    </select>
                  </label>
                </>}
                {error && <div className="error" role="alert">{error}</div>}
                <button className="btn btn-primary" disabled={busy} type="submit">{busy?"Sending OTP...":"Send OTP"}</button>
              </form>
            ) : (
              <form onSubmit={verify} className="form">
                <label className="field">Mobile number
                  <input value={phone} disabled />
                </label>
                <label className="field">6-digit OTP
                  <input value={code} onChange={e=>setCode(e.target.value)} inputMode="numeric" maxLength={6} required />
                </label>
                {error && <div className="error" role="alert">{error}</div>}
                <button className="btn btn-primary" disabled={busy} type="submit">{busy?"Verifying...":"Verify & continue"}</button>
                <div className="row">
                  <button className="btn btn-secondary" type="button" onClick={()=>sendOtp()} disabled={busy}>Resend OTP</button>
                  <button className="btn btn-secondary" type="button" onClick={()=>{setStep("phone"); setCode("");}} disabled={busy}>Change number</button>
                </div>
              </form>
            )}
            <p className="muted" style={{marginTop:14}}>Need help? <Link to="/contact">Contact support</Link></p>
          </div>

          <div className="panel panel-soft">
            <h2 style={{fontSize:"1.2rem",marginBottom:8}}>How OTP sign-in works</h2>
            <ul className="list">
              <li>Enter your Indian mobile number.</li>
              <li>We send a 6-digit OTP by SMS (real provider required).</li>
              <li>OTP expires in 10 minutes; resend has cooldown; attempts are limited.</li>
              <li>On success, your AgriShare account is created/signed in securely.</li>
            </ul>
            <p className="muted" style={{marginTop:12}}>Legacy email/password accounts are still supported by the API for backward compatibility, but the primary sign-in is phone OTP.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

