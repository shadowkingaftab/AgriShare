import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { api, formatRupees, formatDateTime } from "../lib/api";
import type { Booking, Wallet } from "../lib/api";
import { useAuth } from "../app/auth";

export function DashboardPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<number|null>(null);
  const [msg, setMsg] = useState("");

  const load = async () => {
    setLoading(true); setError("");
    try { const [b,w] = await Promise.all([api.myBookings(), api.wallet()]); setBookings(b); setWallet(w); }
    catch(e:any){ setError(e?.message || "Failed to load dashboard"); }
    finally { setLoading(false); }
  };
  useEffect(()=>{ void load(); },[]);

  const act = async (id:number, fn:(id:number)=>Promise<any>, label:string) => {
    setBusy(id); setMsg(""); setError("");
    try { await fn(id); setMsg(label); await load(); } catch(e:any){ setError(e?.message || "Action failed"); } finally { setBusy(null); }
  };
  const addDemo = async () => {
    setBusy(-1); setError(""); setMsg("");
    try { const w = await api.topup(500000); setWallet(w); setMsg("Demo credit added (dev mode only)."); }
    catch(e:any){ setError(e?.message || "Top-up unavailable"); }
    finally { setBusy(null); }
  };

  return (
    <div className="page-pad">
      <div className="container">
        <p className="eyebrow">FARMER DASHBOARD</p>
        <h1 className="section-title">Welcome{user?.name ? `, ${user.name}` : ""}</h1>
        <p className="muted">Find equipment, track bookings, and manage your wallet.</p>
        {msg && <div className="success">{msg}</div>}
        {error && <div className="error">{error}</div>}

        <div className="stats">
          <div className="stat"><div className="label">Bookings</div><div className="value">{bookings.length}</div></div>
          <div className="stat"><div className="label">Wallet balance</div><div className="value">{wallet ? formatRupees(wallet.balance) : "—"}</div></div>
          <div className="stat"><div className="label">Total spent</div><div className="value">{wallet ? formatRupees(wallet.totalSpent) : "—"}</div></div>
          <div className="stat"><div className="label">Quick action</div><div style={{marginTop:10}}><Link className="btn btn-primary btn-small" to="/browse">Find equipment</Link></div></div>
        </div>

        <div className="card card-pad" style={{marginTop:24}}>
          <div className="row" style={{justifyContent:"space-between"}}>
            <div><h2 style={{fontSize:"1.3rem"}}>Wallet</h2><p className="muted">Real payment gateway is not configured in this environment. Demo top-up only works when server MOCK_PAYMENTS_ENABLED=true.</p></div>
            <button className="btn btn-secondary" disabled={busy===-1} onClick={addDemo}>{busy===-1?"Adding...":t("booking.demoCredit")}</button>
          </div>
        </div>

        <h2 style={{fontSize:"1.5rem", marginTop:32}}>My bookings</h2>
        {loading ? <p className="muted" style={{marginTop:12}}>Loading bookings...</p> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>ID</th><th>Machine</th><th>Owner</th><th>Start</th><th>End</th><th>Status</th><th>Total</th><th>Actions</th></tr></thead>
              <tbody>
                {bookings.map(b => (
                  <tr key={b.id}>
                    <td>#{b.id}</td><td>{b.machineName}</td><td>{b.machineOwnerName || "—"}</td>
                    <td>{formatDateTime(b.startTime)}</td><td>{formatDateTime(b.endTime)}</td><td>{b.status}</td><td>{formatRupees(b.totalPaid)}</td>
                    <td className="row">
                      {b.status==="CONFIRMED" && <button className="btn btn-secondary btn-small" disabled={busy===b.id} onClick={()=>act(b.id, api.startBooking, "Booking started.")}>Start</button>}
                      {(b.status==="ACTIVE"||b.status==="LATE") && <button className="btn btn-secondary btn-small" disabled={busy===b.id} onClick={()=>act(b.id, api.returnBooking, "Return recorded.")}>Return</button>}
                      {(b.status==="PENDING"||b.status==="CONFIRMED") && <button className="btn btn-secondary btn-small" disabled={busy===b.id} onClick={()=>act(b.id, api.cancelBooking, "Booking cancelled.")}>Cancel</button>}
                    </td>
                  </tr>
                ))}
                {bookings.length===0 && <tr><td colSpan={8} className="muted">No bookings yet. <Link to="/browse">Browse equipment</Link></td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
