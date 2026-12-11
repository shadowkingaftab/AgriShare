import { Link, NavLink, Outlet } from "react-router-dom";
import { useTranslation } from "react-i18next";
import i18n, { LANGUAGES } from "../i18n";
import { useAuth } from "./auth";

export function Layout() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="container header-inner">
          <Link className="brand" to="/" aria-label="AgriShare home">
            <span className="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 32 32" fill="none"><path d="M16 26V14m0 7c-5.5 0-9-3.5-9-9 5.5 0 9 3.5 9 9Zm0-5c0-5.5 3.5-9 9-9 0 5.5-3.5 9-9 9Z" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </span>
            <span>{t("brand")}</span>
          </Link>
          <nav className="main-nav" aria-label="Main navigation">
            <NavLink to="/">{t("nav.home")}</NavLink>
            <NavLink to="/browse">{t("nav.browse")}</NavLink>
            <NavLink to="/how-it-works">{t("nav.how")}</NavLink>
            <NavLink to="/about">{t("nav.about")}</NavLink>
            <NavLink to="/contact">{t("nav.contact")}</NavLink>
          </nav>
          <div className="header-actions">
            <label className="lang-select-wrap">
              <span className="sr-only">Language</span>
              <select className="lang-select" value={i18n.language} onChange={(e)=>{ void i18n.changeLanguage(e.target.value); localStorage.setItem("agrishare_lang", e.target.value); }}>
                {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
              </select>
            </label>
            {user ? (
              <>
                <Link className="btn btn-secondary btn-small" to={user.role === "ADMIN" ? "/admin" : user.role === "OWNER" ? "/owner" : "/dashboard"}>{t("nav.dashboard")}</Link>
                <button className="btn btn-secondary btn-small" onClick={logout}>Sign out</button>
              </>
            ) : (
              <Link className="btn btn-primary btn-small" to="/login">{t("nav.login")}</Link>
            )}
          </div>
        </div>
      </header>
      <main className="main-content"><Outlet /></main>
      <footer className="site-footer">
        <div className="container footer-inner">
          <div>
            <div className="brand footer-brand"><span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none"><path d="M16 26V14m0 7c-5.5 0-9-3.5-9-9 5.5 0 9 3.5 9 9Zm0-5c0-5.5 3.5-9 9-9 0 5.5-3.5 9-9 9Z" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></svg></span><span>{t("brand")}</span></div>
            <p className="muted">{t("footer.line")}</p>
          </div>
          <div className="footer-links">
            <Link to="/how-it-works">{t("nav.how")}</Link>
            <Link to="/about">{t("nav.about")}</Link>
            <Link to="/contact">{t("nav.contact")}</Link>
            <Link to="/terms">Terms</Link>
            <Link to="/privacy">Privacy</Link>
          </div>
          <p className="muted footer-copy">{t("footer.rights")}</p>
        </div>
      </footer>
    </div>
  );
}
