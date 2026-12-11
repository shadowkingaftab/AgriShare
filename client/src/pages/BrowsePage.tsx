import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { api, formatRupees, machineImage, categoryLabel } from "../lib/api";
import type { Machine } from "../lib/api";

declare const L: any;

const CATS = ["", "TRACTOR","HARVESTER","SPRAYER","PLOUGH","SEEDER","ROTAVATOR","PUMP","THRESHER","OTHER"];

function iconFor(cat: string) {
  const color: Record<string,string> = {TRACTOR:"#8b4a2f",HARVESTER:"#567a3a",SPRAYER:"#7a6a2f",ROTAVATOR:"#5a6f3a",PLOUGH:"#6b4f2f",SEEDER:"#3f6a4a",PUMP:"#3a6a7a",THRESHER:"#7a5a3a"};
  const label: Record<string,string> = {TRACTOR:"TR",HARVESTER:"HV",SPRAYER:"SP",ROTAVATOR:"RT",PLOUGH:"PL",SEEDER:"SD",PUMP:"PM",THRESHER:"TH",OTHER:"EQ"};
  const c = color[cat] || "#4a5f4a";
  const t = label[cat] || "EQ";
  return L.divIcon({ className:"", html:`<div style="width:34px;height:34px;border-radius:10px;background:${c};color:#fff;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:800;border:2px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.25)">${t}</div>`, iconSize:[34,34], iconAnchor:[17,17] });
}

function MapView({ machines, selected, onSelect }: { machines: Machine[]; selected: number | null; onSelect:(id:number)=>void }) {
  const ref = (globalThis as any).__agMapRef || { current: null };
  (globalThis as any).__agMapRef = ref;
  const elId = "ag-map";
  useEffect(() => {
    if (typeof L === "undefined") return;
    if (!ref.current) {
      const map = L.map(elId, { scrollWheelZoom: true }).setView([20.5937,78.9629], 5);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "&copy; OpenStreetMap contributors" }).addTo(map);
      ref.current = { map, cluster: null, markers: {} };
    }
    const { map } = ref.current;
    if (ref.current.cluster) { map.removeLayer(ref.current.cluster); }
    const cluster = L.markerClusterGroup ? L.markerClusterGroup({ maxClusterRadius: 40 }) : L.layerGroup();
    ref.current.markers = {};
    machines.forEach(m => {
      if (!m.location) return;
      const marker = L.marker([m.location.latitude, m.location.longitude], { icon: iconFor(m.category) });
      marker.on("click", () => onSelect(m.id));
      marker.bindTooltip(m.name);
      cluster.addLayer(marker);
      ref.current.markers[m.id] = marker;
    });
    cluster.addTo(map);
    ref.current.cluster = cluster;
    const pts = machines.filter(m=>m.location).map(m=>[m.location!.latitude, m.location!.longitude]);
    if (pts.length === 1) map.setView(pts[0], 11);
    else if (pts.length > 1) map.fitBounds(L.latLngBounds(pts).pad(0.2));
  }, [machines]);
  useEffect(() => {
    if (!ref.current || !selected) return;
    const marker = ref.current.markers[selected];
    if (marker) { ref.current.map.setView(marker.getLatLng(), 12); marker.openTooltip(); }
  }, [selected]);
  return <div id={elId} className="map-wrap" aria-label="Equipment map" role="application" />;
}

export function BrowsePage() {
  const { t } = useTranslation();
  const [sp, setSp] = useSearchParams();
  const [q, setQ] = useState(sp.get("q") || "");
  const [category, setCategory] = useState(sp.get("category") || "");
  const [sort, setSort] = useState(sp.get("sort") || "best");
  const [radiusKm, setRadiusKm] = useState(sp.get("radiusKm") || "100");
  const [loc, setLoc] = useState<{lat:number;lng:number}|null>(sp.get("lat") && sp.get("lng") ? {lat:Number(sp.get("lat")),lng:Number(sp.get("lng"))} : null);
  const [machines, setMachines] = useState<Machine[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<number|null>(null);
  const [locMsg, setLocMsg] = useState("");

  const load = () => {
    setLoading(true); setError("");
    api.search({
      q: q || undefined,
      category: category || undefined,
      sort,
      radiusKm: loc ? (radiusKm || undefined) : undefined,
      latitude: loc?.lat,
      longitude: loc?.lng,
    }).then(r => { setMachines(r.machines); if(r.machines[0]) setSelected(r.machines[0].id); })
      .catch(e => setError(e instanceof Error ? e.message : "Failed to load"))
      .finally(()=>setLoading(false));
  };

  useEffect(() => { load(); }, [category, sort, loc, radiusKm]);

  const onSubmit = (e: React.FormEvent) => { e.preventDefault(); const next = new URLSearchParams(); if(q) next.set("q",q); if(category) next.set("category",category); if(sort) next.set("sort",sort); setSp(next); load(); };
  const useLocation = () => {
    if (!navigator.geolocation) { setLocMsg("Geolocation not supported."); return; }
    setLocMsg(t("search.locating"));
    navigator.geolocation.getCurrentPosition(
      (p) => { const n={lat:p.coords.latitude,lng:p.coords.longitude}; setLoc(n); setLocMsg(`Using your location (${n.lat.toFixed(2)}, ${n.lng.toFixed(2)})`); },
      () => setLocMsg(t("search.locationDenied")),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const selectedMachine = useMemo(()=>machines.find(m=>m.id===selected) || null, [machines, selected]);

  return (
    <div className="page-pad">
      <div className="container">
        <p className="eyebrow">BROWSE & COMPARE</p>
        <h1 className="section-title">Find equipment near you</h1>
        <p className="muted">Real listings from the AgriShare backend. Use filters to compare by price, distance, and rating.</p>

        <form className="search-bar" onSubmit={onSubmit}>
          <input value={q} onChange={e=>setQ(e.target.value)} placeholder={t("search.placeholder")} aria-label="Search equipment" />
          <button className="btn btn-primary" type="submit">{t("search.button")}</button>
          <button className="btn btn-secondary" type="button" onClick={useLocation}>{t("search.location")}</button>
        </form>
        {locMsg && <p className="muted" style={{marginTop:8}}>{locMsg}</p>}

        <div className="filters">
          <label className="field">Category
            <select value={category} onChange={e=>setCategory(e.target.value)}>
              {CATS.map(c => <option key={c} value={c}>{c ? categoryLabel(c) : "All categories"}</option>)}
            </select>
          </label>
          <label className="field">Sort
            <select value={sort} onChange={e=>setSort(e.target.value)}>
              <option value="best">Best match</option>
              <option value="cheapest">Cheapest</option>
              <option value="nearest">Nearest</option>
              <option value="highest_rated">Highest rated</option>
            </select>
          </label>
          <label className="field">Radius ({t("common.km")})
            <select value={radiusKm} onChange={e=>setRadiusKm(e.target.value)} disabled={!loc}>
              {["10","25","50","100","250","500"].map(r=><option key={r} value={r}>{r} km</option>)}
            </select>
          </label>
        </div>

        {error && <div className="error" role="alert">{error}</div>}
        {loading && <p className="muted" style={{marginTop:16}}>{t("listing.loading")}</p>}

        <div className="map-layout" style={{marginTop:24}}>
          <div>
            <MapView machines={machines} selected={selected} onSelect={setSelected} />
          </div>
          <div className="map-side">
            <h2 style={{fontSize:"1.1rem", marginBottom:12}}>Results ({machines.length})</h2>
            {!loading && machines.length === 0 && <p className="notice">{t("listing.noResults")}</p>}
            {machines.map(m => (
              <div key={m.id} className={`map-list-item ${selected===m.id?"active":""}`} onClick={()=>setSelected(m.id)} role="button" tabIndex={0} onKeyDown={(e)=>{if(e.key==="Enter") setSelected(m.id);}}>
                <h4>{m.name}</h4>
                <p>{categoryLabel(m.category)} · {formatRupees(m.dailyRate)}{t("listing.perHour")}{typeof m.distanceKm==="number" ? ` · ${m.distanceKm.toFixed(1)} km` : ""}</p>
                <p>★ {m.ownerTrustScore.toFixed(1)} · {m.ownerName || "Owner"} · {m.status==="ACTIVE"?"Available":"Unavailable"}</p>
                <div style={{marginTop:8}}><Link className="btn btn-secondary btn-small" to={`/machines/${m.id}`}>View / Book</Link></div>
              </div>
            ))}
          </div>
        </div>

        {selectedMachine && (
          <div className="card card-pad" style={{marginTop:24, display:"flex", gap:20, alignItems:"center", flexWrap:"wrap"}}>
            <img src={machineImage(selectedMachine.category, selectedMachine.imageUrl)} alt={selectedMachine.name} style={{width:160,height:110,objectFit:"cover",borderRadius:10}} />
            <div style={{flex:1}}>
              <p className="eyebrow">SELECTED</p>
              <h3 style={{margin:"6px 0"}}>{selectedMachine.name}</h3>
              <p className="muted">{formatRupees(selectedMachine.dailyRate)}{t("listing.perHour")} · ★ {selectedMachine.ownerTrustScore.toFixed(1)} {typeof selectedMachine.distanceKm==="number" ? ` · ${selectedMachine.distanceKm.toFixed(1)} km away` : ""}</p>
            </div>
            <Link className="btn btn-primary" to={`/machines/${selectedMachine.id}`}>Open listing</Link>
          </div>
        )}
      </div>
    </div>
  );
}
