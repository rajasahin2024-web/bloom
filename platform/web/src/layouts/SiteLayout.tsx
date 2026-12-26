/**
 * SiteLayout — public chrome for routes that still live inside React
 * (currently the admin-only CMS post preview). Fetches the shared navbar +
 * footer once and delegates rendering to SiteChromeFrame.
 */
import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { apiFetch, ApiError } from "@/lib/api";
import { SitePreloader } from "@/site/SitePreloader";
import { SiteChromeFrame, type SiteChromeData } from "@/site/SiteChrome";
import { initSiteRuntime } from "@/site/siteRuntime";
import "@/styles/site.css";

export function SiteLayout() {
  const [chrome, setChrome] = useState<SiteChromeData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<SiteChromeData>("/api/content/site-chrome")
      .then(({ data }) => setChrome(data))
      .catch((e: unknown) =>
        setError(e instanceof ApiError ? e.message : "Could not load site chrome."),
      );
  }, []);

  // Re-run site runtime (sticky nav, scroll reveal, count-up) after the
  // chrome + page sections render. siteRuntime is idempotent.
  useEffect(() => {
    if (chrome) initSiteRuntime();
  }, [chrome]);

  if (error) {
    return (
      <main style={{ padding: "2rem" }}>
        <p className="error">{error}</p>
        <Outlet />
      </main>
    );
  }
  if (!chrome) {
    return (
      <div className="site-root">
        <SitePreloader />
      </div>
    );
  }

  return (
    <SiteChromeFrame chrome={chrome}>
      <Outlet />
    </SiteChromeFrame>
  );
}
