/**
 * /admin route — dedicated admin entrance.
 *
 * Session revalidation: a stored token is re-checked against /api/auth/me on
 * every load; non-admin or expired sessions fall back to the sign-in form.
 *
 * Sub-routing: `/admin` renders the dashboard; deeper pages (e.g.
 * `/admin/settings/general`) render inside the same AdminShell via nested
 * Routes — the URL is the source of truth for which page is shown.
 */
import { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { GeneralSettings } from "@/components/admin/GeneralSettings";
import { SeoSettings } from "@/components/admin/SeoSettings";
import { AioSettings } from "@/components/admin/AioSettings";
import { SitemapSettings } from "@/components/admin/SitemapSettings";
import { CmsPosts } from "@/components/admin/CmsPosts";
import { CmsPostEditor } from "@/components/admin/CmsPostEditor";
import { CmsAuthors } from "@/components/admin/CmsAuthors";
import { CmsCategories } from "@/components/admin/CmsCategories";
import { StorageSettings } from "@/components/admin/StorageSettings";
import { MailEngine } from "@/components/admin/MailEngine";
import { fetchMe, refreshSession } from "@/lib/auth";
import type { AdminSession } from "@/lib/auth";
import "@/styles/bloom-login.css";
import "@/styles/admin.css";

export function AdminPage() {
  const [session, setSession] = useState<AdminSession | null>(null);
  const [checking, setChecking] = useState(true);

  // Session restore: no tokens in storage — the HttpOnly refresh cookie
  // rotates into a fresh access token, then /me confirms the admin role.
  useEffect(() => {
    refreshSession()
      .then(async (tokens) => {
        if (!tokens) return;
        const user = await fetchMe(tokens.access_token);
        if (user.role === "admin") setSession({ user, tokens });
      })
      .catch(() => {})
      .finally(() => setChecking(false));
  }, []);

  if (checking) {
    return (
      <div className="wiz-loading" role="status">
        <span className="wiz-spinner" />
        Checking admin session…
      </div>
    );
  }

  if (session) {
    return (
      <AdminShell session={session} onSignOut={() => setSession(null)}>
        <Routes>
          <Route index element={<AdminDashboard session={session} />} />
          <Route
            path="settings/general"
            element={<GeneralSettings session={session} />}
          />
          <Route
            path="settings/seo"
            element={<SeoSettings session={session} />}
          />
          <Route
            path="settings/aio"
            element={<AioSettings session={session} />}
          />
          <Route
            path="settings/sitemaps"
            element={<SitemapSettings session={session} />}
          />
          <Route
            path="settings/storage"
            element={<StorageSettings session={session} />}
          />
          <Route path="mail/*" element={<MailEngine session={session} />} />
          <Route path="cms/posts" element={<CmsPosts session={session} />} />
          <Route
            path="cms/posts/new"
            element={<CmsPostEditor session={session} />}
          />
          <Route
            path="cms/posts/:id/edit"
            element={<CmsPostEditor session={session} />}
          />
          <Route
            path="cms/authors"
            element={<CmsAuthors session={session} />}
          />
          <Route
            path="cms/categories"
            element={<CmsCategories session={session} />}
          />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </AdminShell>
    );
  }
  return <AdminLogin onSuccess={setSession} />;
}
