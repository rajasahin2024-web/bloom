import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import { BaseLayout } from "@/layouts/BaseLayout";
import { SetupGate } from "@/components/SetupGate";
import { SitePage } from "@/site/SitePage";

const SiteLayout = lazy(() =>
  import("@/layouts/SiteLayout").then((m) => ({ default: m.SiteLayout })),
);
const CmsPostPreview = lazy(() =>
  import("@/components/admin/CmsPostPreview").then((m) => ({ default: m.CmsPostPreview })),
);
const SetupPage = lazy(() =>
  import("@/routes/SetupPage").then((m) => ({ default: m.SetupPage })),
);
const AdminPage = lazy(() =>
  import("@/routes/AdminPage").then((m) => ({ default: m.AdminPage })),
);

function RouteFallback() {
  return (
    <div style={{ minHeight: "100vh", background: "#f4f7f1" }} aria-label="Loading" />
  );
}

export function AppRouter() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        {/* The home page intentionally sits outside SetupGate and is statically
            imported: public visitors avoid both setup/branding calls and a
            lazy-chunk waterfall before the single content request can start. */}
        <Route path="/" element={<SitePage slug="home" />} />
        <Route path="/ielts" element={<SitePage slug="ielts" />} />
        <Route element={<SetupGate />}>
          <Route path="/setup" element={<SetupPage />} />
          <Route path="/admin/*" element={<AdminPage />} />
          {/* The remaining marketing pages are exact static prototype
              documents served by nginx/Vite middleware. SiteLayout remains only
              for the admin-only post preview, which intentionally reuses the
              public article chrome. */}
          <Route element={<SiteLayout />}>
            <Route
              path="/admin/cms/posts/:id/preview"
              element={<CmsPostPreview />}
            />
          </Route>
          <Route element={<BaseLayout />}>
            <Route
              path="*"
              element={
                <main style={{ padding: "2rem" }}>
                  <h1>404</h1>
                  <p>Page not found.</p>
                </main>
              }
            />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  );
}
