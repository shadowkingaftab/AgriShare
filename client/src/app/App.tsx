import { Routes, Route, Navigate } from "react-router-dom";
import type { JSX } from "react";
import { AuthProvider, useAuth } from "./auth";
import { Layout } from "./Layout";
import { HomePage } from "../pages/HomePage";
import { BrowsePage } from "../pages/BrowsePage";
import { MachinePage } from "../pages/MachinePage";
import { LoginPage } from "../pages/LoginPage";
import { DashboardPage } from "../pages/DashboardPage";
import { OwnerPage } from "../pages/OwnerPage";
import { AdminPage } from "../pages/AdminPage";
import { HowPage, AboutPage, ContactPage, TermsPage, PrivacyPage } from "../pages/StaticPages";

function Protected({ children, roles }: { children: JSX.Element; roles?: string[] }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="container page-pad">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

export function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/browse" element={<BrowsePage />} />
          <Route path="/machines/:id" element={<MachinePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/how-it-works" element={<HowPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/dashboard" element={<Protected roles={["FARMER"]}><DashboardPage /></Protected>} />
          <Route path="/owner" element={<Protected roles={["OWNER"]}><OwnerPage /></Protected>} />
          <Route path="/admin" element={<Protected roles={["ADMIN"]}><AdminPage /></Protected>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </AuthProvider>
  );
}
