import { readFileSync } from "node:fs";
import path from "node:path";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AppRouter } from "./router";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

const bundle = {
  page: {
    id: "page-1",
    title: "Home",
    meta_description: null,
    sections: [],
  },
  chrome_page: null,
  chrome: {
    nav: {
      brand: { name: "Test brand", tagline: "Tagline", logo_url: "" },
      links: [],
      mobile_links: [],
      cta: { signin_href: "/login", signup_href: "/login", signup_label: "Start" },
    },
    footer: {
      brand: { name: "Test brand", tagline: "Tagline", logo_url: "" },
      columns: [],
      social: [],
      copyright: "© Test",
    },
  },
};

describe("AppRouter home bootstrap", () => {
  beforeEach(() => {
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: vi.fn(() => ({
        matches: false,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("loads the editable home with one content bundle request and no setup/branding gate", async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/api/content/page-bundle/home")) return jsonResponse(bundle);
      if (url.includes("/api/auth/refresh")) return jsonResponse({ detail: "no session" }, 401);
      return jsonResponse({ detail: "not found" }, 404);
    });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <MemoryRouter initialEntries={["/"]}>
        <AppRouter />
      </MemoryRouter>,
    );

    expect((await screen.findAllByText("Test brand", undefined, { timeout: 4000 })).length).toBeGreaterThan(0);
    const urls = fetchMock.mock.calls.map((call) => String(call[0]));
    expect(urls[0]).toContain("/api/content/page-bundle/home");
    expect(urls.filter((url) => url.includes("/api/content/"))).toHaveLength(1);
    expect(urls.some((url) => url.includes("/api/setup/status"))).toBe(false);
    expect(urls.some((url) => url.includes("/api/branding"))).toBe(false);

    await waitFor(() => {
      expect(urls.every((url) => !url.includes("/api/content/pages/home"))).toBe(true);
      expect(urls.every((url) => !url.includes("/api/content/site-chrome"))).toBe(true);
    });
  });

  it("loads the editable IELTS page through React with one ielts bundle request", async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/api/content/page-bundle/ielts")) return jsonResponse(bundle);
      if (url.includes("/api/auth/refresh")) return jsonResponse({ detail: "no session" }, 401);
      return jsonResponse({ detail: "not found" }, 404);
    });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <MemoryRouter initialEntries={["/ielts"]}>
        <AppRouter />
      </MemoryRouter>,
    );

    expect((await screen.findAllByText("Test brand", undefined, { timeout: 4000 })).length).toBeGreaterThan(0);
    const urls = fetchMock.mock.calls.map((call) => String(call[0]));
    expect(urls[0]).toContain("/api/content/page-bundle/ielts");
    expect(urls.filter((url) => url.includes("/api/content/"))).toHaveLength(1);
    expect(urls.some((url) => url.includes("/api/setup/status"))).toBe(false);
    expect(urls.some((url) => url.includes("/api/branding"))).toBe(false);
  });
});

describe("editable IELTS static-routing ownership", () => {
  it("prevents the static clone middleware and nginx from shadowing /ielts", () => {
    const viteConfig = readFileSync(path.resolve(process.cwd(), "vite.config.ts"), "utf8");
    const nginxConfig = readFileSync(path.resolve(process.cwd(), "nginx.conf"), "utf8");
    expect(viteConfig).toContain('const reactOwnedPublicPages = new Set(["ielts"])');
    expect(viteConfig).toContain('withoutSlash === "ielts.html"');
    expect(viteConfig).toContain("!reactOwnedPublicPages.has(pageName)");
    expect(viteConfig).not.toMatch(/"ielts",\s*\n\s*"platform"/);
    expect(nginxConfig).toContain("location ~ ^/ielts/?$");
    expect(nginxConfig).toContain("location = /ielts.html");
    expect(nginxConfig).toContain("return 308 https://$host/ielts$is_args$args;");
    expect(nginxConfig).not.toContain("^/(ielts|platform|");
  });
});

