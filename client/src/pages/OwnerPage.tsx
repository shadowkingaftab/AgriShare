import { useEffect, useState } from "react";
import { api, formatRupees, formatDateTime, categoryLabel } from "../lib/api";
import type { Machine, Booking } from "../lib/api";
import { useAuth } from "../app/auth";

const CATS = ["TRACTOR","HARVESTER","SPRAYER","PLOUGH","SEEDER","ROTAVATOR","PUMP","THRESHER","OTHER"];

export function OwnerPage() {
  const { user } = useAuth();
  const [machines, setMachines] = useState<Machine[]>([]);
  const [requests, setRequests] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState<number|null>(null);
  const [form, setForm] = useState({ name:"", category:"TRACTOR", description:"", dailyRateRupees:"800", latitude:"", longitude:"" });
  const [suggestion, setSuggestion] = useState<any>(null);

  const load = async () => {
    setLoading(true); setError("");
    try { const [m,r] = await Promise.all([api.myMachines(), api.bookingRequests()]); setMachines(m); setRequests(r); }
    catch(e:any){ setError(e?.message || "Failed to load owner dashboard"); }
    finally { setLoading(false); }
  };
  useEffect(()=>{ void load(); },[]);

  const create = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(-2); setError(""); setMsg("");
    try {
      const body: any = { name: form.name, category: form.category, description: form.description || null, dailyRate: Math.round(Number(form.dailyRateRupees)*100), isAvailable: true };
      if (form.latitude && form.longitude) { body.latitude = Number(form.latitude); body.longitude = Number(form.longitude); }
      await api.createMachine(body);
      setMsg("Machine listed."); setForm({ name:"", category:"TRACTOR", description:"", dailyRateRupees:"800", latitude:"", longitude:"" }); setSuggestion(null);
      await load();
    } catch(e:any){ setError(e?.message || "Failed to create machine"); }
    finally { setBusy(null); }
  };

  const getSuggestion = async () => {
    setBusy(-3); setError("");
    try { const s = await api.pricingSuggest({ category: form.category }); setSuggestion(s); if(s?.suggestedHourlyPaise) setForm(f=>({...f, dailyRateRupees: String(Math.round(s.suggestedHourlyPaise/100))})); }
    catch(e:any){ setError(e?.message || "Could not get suggestion"); }
    finally { setBusy(null); }
  };

  const act = async (id:number, fn:(id:number)=>Promise<any>, label:string) => {
    setBusy(id); setMsg(""); setError(""); try { await fn(id); setMsg(label); await load(); } catch(e:any){ setError(e?.message||"Action failed"); } finally { setBusy(null); }
  };

  return (
    <div className="page-pad">
      <div className="container">
        <p className="eyebrow">OWNER DASHBOARD</p>
        <h1 className="section-title">Manage your equipment{user?.name?`, ${user.name}`:""}</h1>
        <p className="muted">List machines, review booking requests, and track active rentals.</p>
        {msg && <div className="success">{msg}</div>}
        {error && <div className="error">{error}</div>}

        <div className="grid-2" style={{marginTop:24}}>
          <div className="card card-pad">
            <h2 style={{fontSize:"1.3rem", marginBottom:8}}>Add equipment</h2>
            <p className="muted">AI photo recognition and production image storage are not configured yet; you can still create a real listing with manual details.</p>
            <form className="form-stack" onSubmit={create}>
              <label>Machine name<input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required placeholder="e.g. Mahindra 575 DI Tractor" /></label>
              <label>Category<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{CATS.map(c=><option key={c} value={c}>{categoryLabel(c)}</option>)}</select></label>
              <label>Description<textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Condition, attachments, notes" /></label>
              <div className="row">
                <label style={{flex:1}}>Hourly rate (₹)<input type="number" min="1" value={form.dailyRateRupees} onChange={e=>setForm({...form,dailyRateRupees:e.target.value})} required /></label>
                <button type="button" className="btn btn-secondary" style={{marginTop:22}} disabled={busy===-3} onClick={getSuggestion}>{busy===-3?"...":"Get price suggestion"}</button>
              </div>
              {suggestion && <div className="notice"><strong>Suggested:</strong> ₹{Math.round(suggestion.suggestedHourlyPaise/100)}/hr ({suggestion.confidence} confidence). {suggestion.isEstimateOnly?"Estimate only - limited market data.":""} <div style={{marginTop:6,fontSize:13}}>{(suggestion.basis||[]).join(" · ")}</div></div>}
              <div className="grid-2">
                <label>Latitude (optional)<input value={form.latitude} onChange={e=>setForm({...form,latitude:e.target.value})} placeholder="12.97" /></label>
                <label>Longitude (optional)<input value={form.longitude} onChange={e=>setForm({...form,longitude:e.target.value})} placeholder="77.59" /></label>
              </div>
              <button className="btn btn-primary" disabled={busy===-2} type="submit">{busy===-2?"Saving...":"Publish listing"}</button>
            </form>
          </div>

          <div className="card card-pad">
            <h2 style={{fontSize:"1.3rem", marginBottom:8}}>Incoming booking requests</h2>
            {loading ? <p className="muted">Loading...</p> : requests.length===0 ? <p className="muted">No pending requests.</p> : (
              <div style={{display:"flex", flexDirection:"column", gap:12}}>
                {requests.map(r => (
                  <div key={r.id} style={{padding:14,border:"1px solid #e6e9df",borderRadius:12}}>
                    <strong>#{r.id} · {r.machineName}</strong>
                    <p className="muted" style={{fontSize:14}}>{r.BookerName} · {formatDateTime(r.startTime)} to {formatDateTime(r.endTime)}</p>
                    <p className="muted" style={{fontSize:14}}>Total: {formatRupees(r.totalPaid)}</p>
                    <div className="row" style={{marginTop:10}}>
                      <button className="btn btn-primary btn-small" disabled={busy===r.id} onClick={()=>act(r.id, api.acceptBooking, `Booking #${r.id} accepted.`)}>Accept</button>
                      <button className="btn btn-secondary btn-small" disabled={busy===r.id} onClick={()=>act(r.id, api.rejectBooking, `Booking #${r.id} rejected.`)}>Reject</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <h2 style={{fontSize:"1.5rem", marginTop:32}}>My listings</h2>
        <div className="table-wrap">
          <table>
            <thead><tr><th>ID</th><th>Name</th><th>Category</th><th>Rate</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {machines.map(m => (
                <tr key={m.id}>
                  <td>#{m.id}</td><td>{m.name}</td><td>{categoryLabel(m.category)}</td><td>{formatRupees(m.dailyRate)}/hr</td><td>{m.status}</td>
                  <td className="row">
                    <button className="btn btn-secondary btn-small" disabled={busy===m.id} onClick={()=>act(m.id, (id)=>api.updateMachine(id,{isAvailable: m.status!=="ACTIVE"}), "Availability updated.")}>{m.status==="ACTIVE"?"Set unavailable":"Set available"}</button>
                    <button className="btn btn-secondary btn-small" disabled={busy===m.id} onClick={()=>act(m.id, api.deleteMachine, "Listing removed.")}>Remove</button>
                  </td>
                </tr>
              ))}
              {machines.length===0 && <tr><td colSpan={6} className="muted">No machines listed yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
