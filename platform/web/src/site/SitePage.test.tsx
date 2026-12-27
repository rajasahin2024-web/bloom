import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

vi.mock("@/lib/api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/api")>()),
  apiFetch: vi.fn(),
}));

vi.mock("@/lib/auth", () => ({
  refreshSession: vi.fn(),
  fetchMe: vi.fn(),
}));

vi.mock("./siteRuntime", () => ({
  initSiteRuntime: vi.fn(),
}));

import { apiFetch } from "@/lib/api";
import { fetchMe, refreshSession } from "@/lib/auth";
import { SitePage } from "./SitePage";
import type { SiteSection } from "./sections/types";

const mockedApiFetch = vi.mocked(apiFetch);
const mockedRefreshSession = vi.mocked(refreshSession);
const mockedFetchMe = vi.mocked(fetchMe);

const statsSection: SiteSection = {
  id: "sec_stats",
  label: "Stats strip",
  type: "stats_strip",
  enabled: true,
  animation: null,
  props: {
    items: [{ label: "Students", value: "100", prefix: "", suffix: "" }],
  },
};

const ctaSection: SiteSection = {
  id: "sec_cta",
  label: "Call to action",
  type: "cta_strip",
  enabled: true,
  animation: null,
  props: {
    heading: "Ready?",
    body: "Start today.",
    cta: { label: "Start", href: "/start" },
  },
};

const page = {
  id: "page-1",
  title: "Home",
  meta_description: null,
  sections: [statsSection, ctaSection],
};

const bundle = {
  page,
  chrome: {
    nav: {
      brand: { name: "Bloom", tagline: "IELTS Academy", logo_url: "" },
      links: [],
      mobile_links: [],
      cta: { signin_href: "/login", signup_href: "/signup", signup_label: "Start" },
    },
    footer: {
      brand: { name: "Bloom", tagline: "IELTS Academy", logo_url: "" },
      columns: [],
      social: [],
      copyright: "© Bloom",
      legal_links: [],
    },
    banner: { on: false, text: "", cta_label: "", href: "" },
  },
  chrome_page: null,
};

describe("SitePage section recovery and edit safety", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: vi.fn(() => ({
        matches: false,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    });
    mockedRefreshSession.mockResolvedValue({
      access_token: "token",
      token_type: "bearer",
      expires_in: 1800,
    });
    mockedFetchMe.mockResolvedValue({
      id: "admin-1",
      email: "admin@example.com",
      phone: null,
      full_name: "Admin",
      role: "admin",
      is_active: true,
      created_at: "2026-01-01T00:00:00Z",
    });
  });

  it("restores an existing deleted section from trash", async () => {
    const patchBodies: { sections: SiteSection[] }[] = [];
    const tombstonedStats: SiteSection = {
      ...statsSection,
      deleted_at: "2026-12-26T00:00:00.000Z",
    };
    const recoveryBundle = {
      ...bundle,
      page: { ...page, sections: [tombstonedStats, ctaSection] },
    };
    mockedApiFetch.mockImplementation((path, options) => {
      if (path.startsWith("/api/content/page-bundle/")) {
        return Promise.resolve({ status: 200, data: recoveryBundle }) as never;
      }
      if (path === "/api/cms/pages/page-1" && options?.method === "PATCH") {
        const body = options.body as { sections: SiteSection[] };
        patchBodies.push(body);
        return Promise.resolve({
          status: 200,
          data: { ...page, sections: body.sections },
        }) as never;
      }
      return Promise.reject(new Error(`unexpected API call: ${path}`));
    });

    render(
      <MemoryRouter>
        <SitePage slug="home" />
      </MemoryRouter>,
    );

    expect(await screen.findByText("Edit mode")).toBeTruthy();
    fireEvent.click(screen.getByRole("switch"));
    expect(await screen.findByText("Deleted sections")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Restore" }));

    await waitFor(() => expect(patchBodies).toHaveLength(1));
    expect(patchBodies[0].sections).toHaveLength(2);
    const restored = patchBodies[0].sections.find((s) => s.id === "sec_stats");
    expect(restored).toBeTruthy();
    expect("deleted_at" in (restored ?? {})).toBe(false);
    expect(await screen.findByText(/Restored “Stats strip”/)).toBeTruthy();
  });

  it("does not expose a delete action inside the edit modal", async () => {
    mockedApiFetch.mockImplementation((path) => {
      if (path.startsWith("/api/content/page-bundle/")) {
        return Promise.resolve({ status: 200, data: bundle }) as never;
      }
      return Promise.reject(new Error(`unexpected API call: ${path}`));
    });

    render(
      <MemoryRouter>
        <SitePage slug="home" />
      </MemoryRouter>,
    );

    expect(await screen.findByText("Edit mode")).toBeTruthy();
    fireEvent.click(screen.getByRole("switch"));
    fireEvent.change(screen.getByLabelText("Choose section to edit"), {
      target: { value: "sec_stats" },
    });

    expect((await screen.findAllByText("Save changes")).length).toBeGreaterThan(0);
    expect(screen.queryByRole("button", { name: "Delete" })).toBeNull();
    expect(screen.getByText(/Turn Visible off to hide a section safely/)).toBeTruthy();
  });


  it("uses clip rather than a scroll-container overflow on the site root", () => {
    const css = readFileSync(resolve(process.cwd(), "src/styles/site.css"), "utf8");
    expect(css).toContain("overflow-x:clip");
    expect(css).toContain("html:has(.site-root){scroll-behavior:smooth;scroll-padding-top:70px}");
    expect(css).toContain("@media(min-width:1440px){html:has(.site-root){scroll-padding-top:76px}}");
    expect(css).not.toContain("font-size:15px;line-height:1.6;overflow-x:hidden");
  });

  it("positions the first section edit chip below the fixed navbar", () => {
    const css = readFileSync(resolve(process.cwd(), "src/styles/site-edit.css"), "utf8");
    expect(css).toMatch(
      /\.site-sections>\.site-sec:first-child>\.site-sec-edit\{top:calc\(var\(--nav-h,70px\) \+ 8px\)\}/,
    );
  });
});
