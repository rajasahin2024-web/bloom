/**
 * CMS-driven public site page — currently restored for the home page only.
 *
 * The page boots from `/api/content/page-bundle/{slug}`, which returns the
 * published sections plus shared nav/footer chrome in one asynchronous
 * response. That keeps the animation-heavy home on a single content request
 * instead of parallel page/chrome calls.
 *
 * Admin edit mode: a fixed toolbar appears for admin sessions; each section
 * gets a hover outline + Edit chip opening the full-screen SiteEditor.
 * Saving PATCHes the whole typed sections array to /api/cms/pages/{id}.
 */
import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { apiFetch, ApiError } from "@/lib/api";
import { fetchMe, refreshSession } from "@/lib/auth";
import { SECTION_REGISTRY, SECTION_TYPES } from "./sections/registry";
import { SitePreloader } from "./SitePreloader";
import { SiteChromeFrame, type SiteChromeData } from "./SiteChrome";
import type { SiteSection } from "./sections/types";
import { initSiteRuntime } from "./siteRuntime";
import "@/styles/site.css";
import "@/styles/site-edit.css";

// The Radix/shadcn-style editor is admin-only, so it is split out of the
// public home bundle and fetched only when an admin opens a section.
const SiteEditor = lazy(() =>
  import("./SiteEditor").then((m) => ({ default: m.SiteEditor })),
);

interface SitePageData {
  id: string;
  title: string;
  meta_description: string | null;
  sections: SiteSection[];
}

interface SitePageBundle {
  page: SitePageData;
  chrome: SiteChromeData;
  chrome_page: SitePageData | null;
}

function blankSection(type: string, index: number): SiteSection {
  return {
    id: `${type}-${Date.now()}-${index}`,
    label: type.replace(/_/g, " "),
    type,
    enabled: true,
    animation: null,
    props: {},
  };
}

function chromeFromSections(
  sections: SiteSection[] | undefined,
  fallback: SiteChromeData,
): SiteChromeData {
  const nav = sections?.find((s) => s.type === "nav");
  const footer = sections?.find((s) => s.type === "footer");
  const banner = sections?.find((s) => s.type === "announcement_bar");
  const fallbackBanner = fallback.banner ?? {
    on: false,
    text: "",
    cta_label: "",
    href: "",
  };
  return {
    nav: { ...fallback.nav, ...(nav?.props ?? {}) },
    footer: { ...fallback.footer, ...(footer?.props ?? {}) },
    banner: banner
      ? { ...fallbackBanner, ...(banner.props ?? {}), on: banner.enabled }
      : fallback.banner,
  };
}

export function SitePage({ slug: slugProp }: { slug?: string }) {
  const params = useParams();
  const slug = slugProp ?? params.slug ?? "home";
  const [bundle, setBundle] = useState<SitePageBundle | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [undoDeleteId, setUndoDeleteId] = useState<string | null>(null);

  const page = bundle?.page ?? null;

  useEffect(() => {
    setBundle(null);
    setError(null);
    setAdminToken(null);
    document.title =
      "Bloom IELTS Academy — the school for English, accepted all over the globe";
    const applyPage = (data: SitePageBundle) => {
      setBundle(data);
      if (data.page.title) document.title = data.page.title;
      if (data.page.meta_description) {
        document
          .querySelector('meta[name="description"]')
          ?.setAttribute("content", data.page.meta_description);
      }
    };
    apiFetch<SitePageBundle>(`/api/content/page-bundle/${slug}`)
      .then(({ data }) => applyPage(data))
      .catch((e: unknown) => {
        setError(e instanceof ApiError ? e.message : "Could not load the page.");
      });
  }, [slug]);

  useEffect(() => {
    if (page) initSiteRuntime();
  }, [page]);

  // Deep links must scroll after async content renders — the target element
  // does not exist at initial navigation time.
  useEffect(() => {
    if (!page || !window.location.hash) return;
    try {
      document.querySelector(window.location.hash)?.scrollIntoView();
    } catch {
      /* malformed hash — ignore */
    }
  }, [page]);

  // Admin affordances are intentionally loaded after first content paint and
  // strictly sequentially (refresh → me), never in parallel with the content
  // bootstrap. Anonymous visitors pay no auth-request cost at all until the
  // page itself is already available.
  useEffect(() => {
    if (!page) return;
    let cancelled = false;
    void (async () => {
      try {
        const tokens = await refreshSession();
        if (!tokens || cancelled) return;
        const user = await fetchMe(tokens.access_token);
        if (!cancelled && user.role === "admin") setAdminToken(tokens.access_token);
      } catch {
        if (!cancelled) setAdminToken(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [page]);

  useEffect(() => {
    if (!note) return;
    const t = window.setTimeout(
      () => {
        setNote(null);
        setUndoDeleteId(null);
      },
      undoDeleteId ? 8000 : 3500,
    );
    return () => window.clearTimeout(t);
  }, [note, undoDeleteId]);

  const sections = useMemo(
    () => (page?.sections ?? []).filter((s) => s.type !== "nav" && s.type !== "footer"),
    [page],
  );
  const chromeSections = useMemo(
    () => bundle?.chrome_page?.sections ?? [],
    [bundle],
  );
  const deletedSections = useMemo(
    () => sections.filter((s) => s.deleted_at),
    [sections],
  );
  const undoDeleteSection = sections.find((s) => s.id === undoDeleteId) ?? null;
  const current =
    [...sections, ...chromeSections].find((s) => s.id === openId) ?? null;
  const currentIsChrome = chromeSections.some((s) => s.id === current?.id);

  async function persist(
    target: "page" | "chrome",
    next: SiteSection[],
    notify: boolean,
  ): Promise<boolean> {
    const targetPage = target === "chrome" ? bundle?.chrome_page : page;
    if (!adminToken || !targetPage) return false;
    setSaving(true);
    try {
      const { data } = await apiFetch<SitePageData>(
        `/api/cms/pages/${targetPage.id}`,
        { method: "PATCH", body: { sections: next }, token: adminToken },
      );
      setBundle((currentBundle) => {
        if (!currentBundle) return currentBundle;
        return target === "chrome"
          ? { ...currentBundle, chrome_page: data }
          : { ...currentBundle, page: data };
      });
      if (notify) setNote("Saved — live now.");
      return true;
    } catch (e) {
      setNote(e instanceof ApiError ? e.message : "Save failed.");
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function handleSave(updated: SiteSection) {
    const target = chromeSections.some((s) => s.id === updated.id) ? "chrome" : "page";
    const source = target === "chrome" ? chromeSections : sections;
    const next = source.map((s) => (s.id === updated.id ? updated : s));
    if (await persist(target, next, true)) setOpenId(null);
  }

  async function handleDelete() {
    if (!current || currentIsChrome) return;
    const deleted: SiteSection = {
      ...current,
      deleted_at: new Date().toISOString(),
    };
    const next = sections.map((s) => (s.id === current.id ? deleted : s));
    if (await persist("page", next, false)) {
      setOpenId(null);
      setUndoDeleteId(current.id);
      setNote(`Deleted “${current.label}”.`);
    }
  }

  async function restoreSection(section: SiteSection) {
    const restored: SiteSection = { ...section };
    delete restored.deleted_at;
    const next = sections.map((s) => (s.id === section.id ? restored : s));
    if (await persist("page", next, false)) {
      setUndoDeleteId(null);
      setNote(`Restored “${section.label}” — live again.`);
    }
  }

  function addSection(type: string) {
    const next = [...sections, blankSection(type, sections.length)];
    void persist("page", next, true);
  }

  if (error) {
    return (
      <main style={{ padding: "2rem" }}>
        <h1>Home</h1>
        <p className="error">{error}</p>
      </main>
    );
  }
  if (!bundle || !page) {
    return (
      <div className="site-root">
        <SitePreloader />
      </div>
    );
  }

  const chromeData = chromeFromSections(chromeSections, bundle.chrome);

  return (
    <>
      {adminToken && (
        <div className="site-edit-bar">
          <b>Edit mode</b>
          <button
            type="button"
            className={`adm-switch${editing ? " on" : ""}`}
            role="switch"
            aria-checked={editing}
            onClick={() => setEditing(!editing)}
          >
            <i />
          </button>
          <span>{editing ? "Click a section’s Edit chip" : "off"}</span>
          {editing && (
            <label className="site-edit-picker-label">
              <span>Section</span>
              <select
                className="site-edit-picker"
                defaultValue=""
                aria-label="Choose section to edit"
                onChange={(e) => {
                  if (e.target.value) setOpenId(e.target.value);
                  e.target.value = "";
                }}
              >
                <option value="">Choose…</option>
                <optgroup label="Page sections">
                  {sections
                    .filter((s) => !s.deleted_at)
                    .map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                </optgroup>
                <optgroup label="Shared chrome">
                  {chromeSections.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </optgroup>
              </select>
            </label>
          )}
        </div>
      )}
      <SiteChromeFrame
        chrome={chromeData}
        editing={editing}
        chromeSections={chromeSections}
        onEditSection={setOpenId}
      >
        <div className={editing ? "site-sections editing" : "site-sections"}>
          {sections
            .filter((s) => !s.deleted_at && (s.enabled || editing))
            .map((s) => {
              const C = SECTION_REGISTRY[s.type];
              return (
                <div
                  key={s.id}
                  className={`site-sec${editing ? " editable" : ""}${s.enabled ? "" : " off"}`}
                >
                  {editing && (
                    <button
                      type="button"
                      className="site-sec-edit"
                      onClick={() => setOpenId(s.id)}
                    >
                      Edit — {s.label}
                    </button>
                  )}
                  {C ? <C props={s.props} animation={s.animation} /> : null}
                </div>
              );
            })}
          {editing && (
            <div className="site-add-section">
              <select
                defaultValue=""
                onChange={(e) => {
                  if (e.target.value) addSection(e.target.value);
                  e.target.value = "";
                }}
              >
                <option value="">+ Add section…</option>
                {SECTION_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t.replace(/_/g, " ")}
                  </option>
                ))}
              </select>
            </div>
          )}
          {editing && deletedSections.length > 0 && (
            <div className="site-deleted-sections">
              <b>Deleted sections</b>
              {deletedSections.map((s) => (
                <div key={s.id} className="site-deleted-row">
                  <span>{s.label}</span>
                  <button type="button" onClick={() => void restoreSection(s)}>
                    Restore
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </SiteChromeFrame>

      {current && adminToken && (
        <Suspense fallback={<div className="adm-toast">Loading editor…</div>}>
          <SiteEditor
            section={current}
            token={adminToken}
            canDelete={!currentIsChrome}
            onSave={(updated) => void handleSave(updated)}
            onClose={() => setOpenId(null)}
            onDelete={() => void handleDelete()}
          />
        </Suspense>
      )}
      {note && (
        <div className="adm-toast">
          <span>{note}</span>
          {undoDeleteSection && (
            <button
              type="button"
              className="adm-toast-action"
              onClick={() => void restoreSection(undoDeleteSection)}
            >
              Undo
            </button>
          )}
        </div>
      )}
      {saving && <div className="adm-toast">Saving…</div>}
    </>
  );
}
