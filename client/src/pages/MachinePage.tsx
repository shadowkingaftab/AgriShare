import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { api, formatRupees, machineImage, categoryLabel } from "../lib/api";
import type { Machine } from "../lib/api";
import { useAuth } from "../app/auth";

export function MachinePage() {
  const { id } = useParams();
  const nav = useNavigate();
  const { t } = useTranslation();
  const { user } = useAuth();
  const [m, setM] = useState<Machine | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [start, setStart] = useState(() => { const d=new Date(); d.setHours(d.getHours()+1,0,0,0); return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16); });
  const [end, setEnd] = useState(() => { const d=new Date(); d.setHours(d.getHours()+3,0,0,0); return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16); });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    const n = Number(id);
    if (!n) { setError("Invalid machine"); setLoading(false); return; }
    api.getMachine(n).then(setM).catch(e=>setError(e instanceof Error?e.message:"Failed to load machine")).finally(()=>setLoading(false));
  }, [id]);

  const hours = Math.max(0, Math.ceil((new Date(end).getTime() - new Date(start).getTime())/3600000));
  const total = m ? m.dailyRate * hours : 0;

  const book = async () => {
    if (!user) { nav("/login"); return; }
    if (!m) return;
    setBusy(true); setErr(""); setMsg("");
    try {
      const b = await api.createBooking({ machineId: m.id, startTime: new Date(start).toISOString(), endTime: new Date(end).toISOString() });
      setMsg(`Booking request #${b.id} created (${b.status}). The owner must approve it.`);
    } catch (e:any) { setErr(e?.message || "Booking failed"); }
    finally { setBusy(false); }
  };

  if (loading) return <div className="container page-pad"><p>{t("common.loading")}</p></div>;
  if (error || !m) return <div className="container page-pad"><div className="error">{error || "Not found"}</div><p style={{marginTop:12}}><Link to="/browse">Back to browse</Link></p></div>;

  return (
    <div className="page-pad">
      <div className="container detail-layout">
        <div>
          <div className="detail-media"><img src={machineImage(m.category, m.imageUrl)} alt={m.name} /></div>
          <div className="card card-pad" style={{marginTop:20}}>
            <h3 style={{marginBottom:8}}>About this machine</h3>
            <p className="muted">{m.description || "No description provided by owner yet. Confirm condition, attachments, and delivery details before booking."}</p>
          </div>
        </div>
        <div className="detail-panel">
          <p className="eyebrow">{categoryLabel(m.category)}</p>
          <h1>{m.name}</h1>
          <p className="muted">Listed by {m.ownerName || "local owner"} · ★ {m.ownerTrustScore.toFixed(1)}</p>
          <div className="kv">
            <div><span>Price</span><strong>{formatRupees(m.dailyRate)} / hour</strong></div>
            <div><span>Status</span><strong>{m.status === "ACTIVE" ? "Available" : "Unavailable"}</strong></div>
            <div><span>Distance</span><strong>{typeof m.distanceKm === "number" ? `${m.distanceKm.toFixed(1)} km` : "See map on browse page"}</strong></div>
            <div><span>Owner</span><strong>{m.ownerName || "Owner"}</strong></div>
          </div>

          <div className="card card-pad" style={{background:"#f8faf6"}}>
            <h3 style={{marginBottom:12}}>{t("booking.title")}</h3>
            {!user && <p className="notice">Sign in to request a booking. Phone OTP login is the production target; SMS provider is not configured in this environment, so email/password is used.</p>}
            <div className="form-stack">
              <label>{t("booking.start")}<input type="datetime-local" value={start} onChange={e=>setStart(e.target.value)} /></label>
              <label>{t("booking.end")}<input type="datetime-local" value={end} onChange={e=>setEnd(e.target.value)} min={start} /></label>
              <div className="kv" style={{margin:"4px 0"}}>
                <div><span>Duration</span><strong>{hours} hour(s)</strong></div>
                <div><span>{t("booking.total")}</span><strong>{formatRupees(total)}</strong></div>
              </div>
              <p className="muted" style={{fontSize:13}}>Booking is requested first. Owner approval and payment/wallet rules apply. No fake payment is marked successful.</p>
              {err && <div className="error">{err}</div>}
              {msg && <div className="success">{msg} <Link to="/dashboard">Go to dashboard</Link></div>}
              <button className="btn btn-primary" disabled={busy || hours<=0 || m.status!=="ACTIVE"} onClick={book}>{busy?"Submitting...":(user?t("booking.confirm"):"Sign in to book")}</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
