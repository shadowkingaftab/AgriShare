import { useEffect, useState } from "react";
import { api, formatRupees } from "../lib/api";
import type { User } from "../lib/api";

export function AdminPage() {
  const [overview, setOverview] = useState<any>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState<number|null>(null);

  const load = async () => {
    setError("");
    try {
      const [o,u] = await Promise.all([api.adminOverview(), api.adminUsers()]);
      setOverview(o); setUsers(u.users);
    } catch(e:any){ setError(e?.message || "Failed to load admin data"); }
  };
  useEffect(()=>{ void load(); },[]);

  const suspend = async (id:number) => {
    const reason = window.prompt("Reason for suspension?");
    if(!reason) return;
    setBusy(id); setMsg(""); setError("");
    try {
      const API = (import.meta.env.VITE_API_URL?.trim() || (import.meta.env.DEV ? "http://localhost:3000" : "")).replace(/\/+$/, "");
      const res = await fetch(`${API}/admin/users/${id}/suspend`,{method:"POST",headers:{"Content-Type":"application/json", Authorization:`Bearer ${localStorage.getItem("agrishare_token")}`},body:JSON.stringify({reason})});
      const data = await res.json().catch(()=>null);
      if(!res.ok) throw new Error(data?.error?.message || "Suspend failed");
      setMsg("User suspended."); await load();
    } catch(e:any){ setError(e?.message||"Failed"); } finally{ setBusy(null);}
  };

  return (
    <div className="page-pad">
      <div className="container">
        <p className="eyebrow">ADMIN</p>
        <h1 className="section-title">Platform administration</h1>
        <p className="muted">Manage users and monitor platform activity. Use with care.</p>
        {msg && <div className="success">{msg}</div>}
        {error && <div className="error">{error}</div>}
        <div className="stats">
          <div className="stat"><div className="label">Users</div><div className="value">{overview?.totalUsers ?? "—"}</div></div>
          <div className="stat"><div className="label">Machines</div><div className="value">{overview?.totalMachines ?? "—"}</div></div>
          <div className="stat"><div className="label">Bookings</div><div className="value">{overview?.totalBookings ?? "—"}</div></div>
          <div className="stat"><div className="label">Revenue</div><div className="value">{overview ? formatRupees(overview.totalRevenue) : "—"}</div></div>
        </div>
        <h2 style={{fontSize:"1.4rem", marginTop:28}}>Users</h2>
        <div className="table-wrap">
          <table><thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Role</th><th>Trust</th><th>Created</th><th>Action</th></tr></thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}><td>{u.id}</td><td>{u.name||"—"}</td><td>{u.email}</td><td>{u.role}</td><td>{u.trustScore.toFixed(1)}</td><td>{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td><button className="btn btn-secondary btn-small" disabled={busy===u.id} onClick={()=>suspend(u.id)}>Suspend</button></td></tr>
              ))}
              {users.length===0 && <tr><td colSpan={7} className="muted">No users found.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
