import { Route, Routes } from "react-router-dom";
import { BaseLayout } from "@/layouts/BaseLayout";
import { SiteLayout } from "@/layouts/SiteLayout";
import { SetupGate } from "@/components/SetupGate";
import { CmsPostPreview } from "@/components/admin/CmsPostPreview";
import { SetupPage } from "@/routes/SetupPage";
import { AdminPage } from "@/routes/AdminPage";

export function AppRouter() {
  return (
    <Routes>
      <Route element={<SetupGate />}>
        <Route path="/setup" element={<SetupPage />} />
        <Route path="/admin/*" element={<AdminPage />} />
        {/* Public marketing pages are served as exact static prototype
            documents by the edge middleware/nginx before React sees them.
            They are deliberately not React routes any more, so the retired
            public implementation and its old CSS can never bleed back in.
            SiteLayout remains only for the admin-only post preview, which
            intentionally reuses the public article chrome. */}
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
  );
}
