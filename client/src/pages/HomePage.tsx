import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { api, formatRupees, machineImage, categoryLabel } from "../lib/api";
import type { Machine } from "../lib/api";

function MachineCard({ m }: { m: Machine }) {
  const { t } = useTranslation();
  return (
    <article className="machine-card">
      <div className="machine-media">
        <img src={machineImage(m.category, m.imageUrl)} alt={m.name} loading="lazy" />
        {m.ownerTrustScore >= 4.5 && <span className="badge">{t("listing.topRated")}</span>}
        <span className="badge-cat">{categoryLabel(m.category)}</span>
      </div>
      <div className="machine-body">
        <div className="machine-title-row">
          <h3>{m.name}</h3>
          <span className="rating-pill">★ {m.ownerTrustScore.toFixed(1)}</span>
        </div>
        <p className="machine-meta">{m.ownerName ? `By ${m.ownerName}` : "Local owner"}{typeof m.distanceKm === "number" ? ` · ${m.distanceKm.toFixed(1)} km away` : ""}</p>
        <p className="machine-meta">{m.status === "ACTIVE" ? t("listing.available") : t("listing.unavailable")}</p>
        <div className="machine-price-row">
          <div className="price"><strong>{formatRupees(m.dailyRate)}</strong> <span>{t("listing.perHour")}</span></div>
          <Link className="btn btn-secondary btn-small" to={`/machines/${m.id}`}>{t("listing.view")}</Link>
        </div>
      </div>
    </article>
  );
}

export function HomePage() {
  const { t } = useTranslation();
  const nav = useNavigate();
  const [q, setQ] = useState("");
  const [machines, setMachines] = useState<Machine[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [loc, setLoc] = useState<{lat:number;lng:number}|null>(null);
  const [locMsg, setLocMsg] = useState("");

  useEffect(() => {
    let on = true;
    setLoading(true); setError("");
    api.search({ q: q || undefined, ...(loc?{latitude:loc.lat, longitude:loc.lng, radiusKm:100}:{}) })
      .then(r => { if(on) setMachines(r.machines.slice(0,6)); })
      .catch(e => { if(on) setError(e instanceof Error ? e.message : "Failed to load"); })
      .finally(() => { if(on) setLoading(false); });
    return () => { on = false; };
  }, [loc]);

  const onSearch = (e: React.FormEvent) => { e.preventDefault(); nav(`/browse?q=${encodeURIComponent(q)}`); };
  const useLocation = () => {
    if (!navigator.geolocation) { setLocMsg("Geolocation is not supported on this device."); return; }
    setLocMsg(t("search.locating"));
    navigator.geolocation.getCurrentPosition(
      (p) => { setLoc({lat:p.coords.latitude,lng:p.coords.longitude}); setLocMsg(`Location set (${p.coords.latitude.toFixed(2)}, ${p.coords.longitude.toFixed(2)})`); },
      () => { setLocMsg(t("search.locationDenied")); },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">{t("hero.eyebrow")}</p>
          <h1>{t("hero.titleA")}<br />{t("hero.titleB")}</h1>
          <p>{t("hero.body")}</p>
          <form className="search-bar" onSubmit={onSearch}>
            <input value={q} onChange={e=>setQ(e.target.value)} placeholder={t("search.placeholder")} aria-label="Search equipment" />
            <button className="btn btn-primary" type="submit">{t("search.button")}</button>
            <button className="btn btn-secondary" type="button" onClick={useLocation}>{t("search.location")}</button>
          </form>
          {locMsg && <p className="muted" style={{marginTop:10}}>{locMsg}</p>}
          <div className="row" style={{marginTop:20}}>
            <Link className="btn btn-terra" to="/browse">{t("hero.cta")}</Link>
            <Link className="btn btn-secondary" to="/owner">{t("hero.secondary")}</Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <p className="eyebrow">READY WHEN YOU ARE</p>
          <h2 className="section-title">{t("sections.nearby")}</h2>
          <p className="muted">Real listings from the AgriShare backend.</p>
          {error && <div className="error" role="alert">{error}. Make sure the API is running and VITE_API_URL is configured.</div>}
          {loading && <p className="muted" style={{marginTop:16}}>{t("listing.loading")}</p>}
          <div className="machines-grid">
            {!loading && !error && machines.map(m => <MachineCard key={m.id} m={m} />)}
          </div>
          {!loading && !error && machines.length === 0 && <p className="notice">{t("listing.noResults")}</p>}
          <div style={{marginTop:24}}><Link className="btn btn-secondary" to="/browse">View all equipment</Link></div>
        </div>
      </section>

      <section className="section" style={{background:"#f1f4ec", borderTop:"1px solid #e5e9df", borderBottom:"1px solid #e5e9df"}}>
        <div className="container">
          <p className="eyebrow">GOOD THINGS GROW TOGETHER</p>
          <h2 className="section-title">{t("sections.how")}</h2>
          <div className="grid-3" style={{marginTop:24}}>
            <div className="card card-pad"><p className="eyebrow">01</p><h3 style={{margin:"10px 0"}}>{t("how.s1t")}</h3><p className="muted">{t("how.s1b")}</p></div>
            <div className="card card-pad"><p className="eyebrow">02</p><h3 style={{margin:"10px 0"}}>{t("how.s2t")}</h3><p className="muted">{t("how.s2b")}</p></div>
            <div className="card card-pad"><p className="eyebrow">03</p><h3 style={{margin:"10px 0"}}>{t("how.s3t")}</h3><p className="muted">{t("how.s3b")}</p></div>
          </div>
        </div>
      </section>
    </>
  );
}
