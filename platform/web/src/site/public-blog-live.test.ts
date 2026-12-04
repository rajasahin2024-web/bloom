import { readFileSync } from "node:fs";
import path from "node:path";
import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { waitFor } from "@testing-library/react";

const connector = readFileSync(
  path.resolve(process.cwd(), "site-shared/blog-live-cms.js"),
  "utf8",
);

interface FetchReply {
  body: unknown;
  status?: number;
}

function jsonResponse({ body, status = 200 }: FetchReply) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response;
}

function installCmsFixture() {
  const store = {
    blogs: [
      {
        id: "fixture",
        title: "Fixture-only prototype post",
        status: "published",
      },
    ],
  };
  (window as unknown as { cms: () => typeof store }).cms = () => store;
  (window as unknown as { cmsEsc: (value: unknown) => string }).cmsEsc = (
    value,
  ) =>
    String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  return store;
}

function installBlogDom() {
  document.head.innerHTML =
    '<meta name="description" content="index description">' +
    '<link rel="canonical" href="https://bloomielts.com/blog.html">';
  document.body.innerHTML = `
    <header class="pgx"><div class="pgx-stats">
      <div><b data-to="8">0</b><span>long-form guides</span></div>
      <div><b data-to="7">0</b><span>authors</span></div>
    </div></header>
    <div class="pgx-marq"></div>
    <section class="sec" id="indexSec">
      <div id="blogFilter"></div><div id="blogFeatured"></div>
      <div id="blogGrid"></div><div id="blogEmpty"></div><div id="newsGrid"></div>
    </section>
    <section class="sec paper" id="newsSec"></section>
    <section class="sec" id="article" style="display:none">
      <div id="artHead"></div><div id="artBody"></div><div id="artFoot"></div>
    </section>`;
}

function publishedPost(overrides: Record<string, unknown>) {
  return {
    id: "post-id",
    slug: "post-slug",
    title: "Post title",
    category: "Writing",
    author: "Elena Marchetti",
    excerpt: "A useful excerpt",
    body: "<p>Body</p>",
    tags: ["Writing"],
    read_minutes: 5,
    featured: false,
    status: "published",
    published_at: "2026-09-02T10:00:00Z",
    created_at: "2026-09-01T10:00:00Z",
    hero_url: null,
    author_avatar_url: null,
    ...overrides,
  };
}

let store: ReturnType<typeof installCmsFixture>;

beforeEach(() => {
  installBlogDom();
  store = installCmsFixture();
  window.history.pushState({}, "", "/blog");
});

afterEach(() => {
  vi.unstubAllGlobals();
  delete (window as unknown as Record<string, unknown>).cms;
  delete (window as unknown as Record<string, unknown>).cmsEsc;
});

describe("static public blog live CMS connector", () => {
  it("renders published CMS posts newest-first, hides drafts/fixtures, and filters real categories", async () => {
    const posts = [
      publishedPost({
        id: "older",
        slug: "older-live",
        title: "Older live guide",
        category: "Reading",
        author: "James Okonkwo",
        published_at: "2026-09-01T10:00:00Z",
      }),
      publishedPost({
        id: "newest",
        slug: "newest-live",
        title: "Newest live guide",
        category: "Writing",
        author: "Elena Marchetti",
        featured: true,
        published_at: "2026-09-03T10:00:00Z",
        hero_url: "https://cdn.example.com/newest.jpg",
      }),
      publishedPost({
        id: "draft",
        slug: "draft-secret",
        title: "Draft secret",
        status: "draft",
        published_at: "2026-09-04T10:00:00Z",
      }),
    ];
    const fetchMock = vi.fn((input: RequestInfo | URL) => {
      const url = String(input);
      if (url.startsWith("/api/content/posts?")) {
        return Promise.resolve(
          jsonResponse({
            body: { items: posts, total: posts.length, page: 1, page_size: 100 },
          }),
        );
      }
      if (url === "/api/content/blog/categories") {
        return Promise.resolve(
          jsonResponse({
            body: [
              { name: "Reading", slug: "reading", post_count: 1 },
              { name: "Writing", slug: "writing", post_count: 1 },
            ],
          }),
        );
      }
      return Promise.reject(new Error(`unexpected fetch ${url}`));
    });
    vi.stubGlobal("fetch", fetchMock);

    window.eval(connector);

    await waitFor(() =>
      expect(document.getElementById("blogFeatured")?.textContent).toContain(
        "Newest live guide",
      ),
    );
    expect(document.body.textContent).not.toContain("Fixture-only prototype post");
    expect(document.body.textContent).not.toContain("Draft secret");
    expect(store.blogs).toEqual([]);

    const featuredLink = document.querySelector<HTMLAnchorElement>(
      '#blogFeatured a[href="/blog/newest-live"]',
    );
    expect(featuredLink).toBeTruthy();
    expect(featuredLink?.querySelector("img")?.getAttribute("src")).toBe(
      "https://cdn.example.com/newest.jpg",
    );
    expect(
      document.querySelector('#blogGrid a[href="/blog/older-live"]'),
    ).toBeTruthy();
    expect(document.querySelector('[data-cat="Writing"]')?.textContent).toContain("1");
    expect(document.querySelector('[data-cat="Reading"]')?.textContent).toContain("1");

    document.querySelector<HTMLButtonElement>('[data-cat="Writing"]')?.click();
    await waitFor(() =>
      expect(document.getElementById("blogGrid")?.textContent).toContain(
        "Newest live guide",
      ),
    );
    expect(document.getElementById("blogGrid")?.textContent).not.toContain(
      "Older live guide",
    );
    expect(document.getElementById("blogFeatured")?.textContent).not.toContain(
      "Newest live guide",
    );
  });

  it("shows a designed empty state when the CMS has no published posts", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo | URL) => {
        const url = String(input);
        if (url.startsWith("/api/content/posts?")) {
          return Promise.resolve(
            jsonResponse({ body: { items: [], total: 0, page: 1, page_size: 100 } }),
          );
        }
        if (url === "/api/content/blog/categories") {
          return Promise.resolve(jsonResponse({ body: [] }));
        }
        return Promise.reject(new Error(`unexpected fetch ${url}`));
      }),
    );

    window.eval(connector);

    await waitFor(() =>
      expect(document.getElementById("blogEmpty")?.textContent).toContain(
        "No published guides yet",
      ),
    );
  });

  it("renders a clean-URL CMS article with sanitized rich content, related posts, SEO, and a view beacon", async () => {
    window.history.pushState({}, "", "/blog/live-article");
    const detail = publishedPost({
      id: "detail",
      slug: "live-article",
      title: "Live article title",
      meta_title: "Live article SEO title",
      meta_description: "Live article SEO description",
      excerpt: "Article excerpt",
      category: "Strategy",
      author: "Dr. Elena Marchetti",
      hero_url: "https://cdn.example.com/hero.jpg",
      body:
        '<h2>Task response</h2><p>Hello <strong>structure</strong><script>alert(1)</script></p>' +
        '<p><a href="javascript:alert(1)" onclick="alert(1)">bad link</a>' +
        '<a href="https://example.com" target="_blank">good link</a></p>' +
        '<img src="javascript:alert(1)" onerror="alert(1)">',
      tags: ["Writing", "Band descriptors"],
      related_posts: [
        publishedPost({
          id: "related",
          slug: "related-guide",
          title: "Related guide",
          category: "Writing",
        }),
      ],
    });
    const fetchMock = vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url === "/api/content/posts/live-article") {
        return Promise.resolve(jsonResponse({ body: detail }));
      }
      if (url === "/api/content/posts/live-article/view" && init?.method === "POST") {
        return Promise.resolve(jsonResponse({ body: { view_count: 8 } }));
      }
      return Promise.reject(new Error(`unexpected fetch ${url} ${init?.method ?? "GET"}`));
    });
    vi.stubGlobal("fetch", fetchMock);

    window.eval(connector);

    await waitFor(() =>
      expect(document.getElementById("artHead")?.textContent).toContain(
        "Live article title",
      ),
    );
    expect(document.getElementById("article")?.style.display).toBe("block");
    expect(document.getElementById("indexSec")?.style.display).toBe("none");
    expect(document.getElementById("artBody")?.querySelector("script")).toBeNull();
    expect(document.getElementById("artBody")?.querySelector("[onclick]")).toBeNull();
    expect(document.getElementById("artBody")?.innerHTML).toContain("<strong>structure</strong>");
    const badLink = Array.from(
      document.getElementById("artBody")?.querySelectorAll("a") ?? [],
    ).find((a) => a.textContent === "bad link");
    expect(badLink?.getAttribute("href")).toBeNull();
    expect(document.getElementById("artBody")?.querySelector("img")).toBeNull();
    expect(
      document.querySelector('#artFoot a[href="/blog/related-guide"]'),
    ).toBeTruthy();
    expect(document.title).toBe("Live article SEO title — Bloom IELTS Academy");
    expect(
      document.querySelector<HTMLMetaElement>('meta[name="description"]')?.content,
    ).toBe("Live article SEO description");
    expect(
      document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href,
    ).toBe("https://bloomielts.com/blog/live-article");
    await waitFor(() =>
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/content/posts/live-article/view",
        expect.objectContaining({ method: "POST" }),
      ),
    );
  });

  it("keeps legacy ?post= links working while canonicalising them to /blog/slug", async () => {
    window.history.pushState({}, "", "/blog.html?post=legacy-guide");
    const detail = publishedPost({
      id: "legacy",
      slug: "legacy-guide",
      title: "Legacy linked guide",
      body: "Plain text body",
      related_posts: [],
    });
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo | URL) => {
        const url = String(input);
        if (url === "/api/content/posts/legacy-guide") {
          return Promise.resolve(jsonResponse({ body: detail }));
        }
        if (url === "/api/content/posts/legacy-guide/view") {
          return Promise.resolve(jsonResponse({ body: { view_count: 2 } }));
        }
        return Promise.reject(new Error(`unexpected fetch ${url}`));
      }),
    );

    window.eval(connector);

    await waitFor(() =>
      expect(document.getElementById("artHead")?.textContent).toContain(
        "Legacy linked guide",
      ),
    );
    expect(window.location.pathname).toBe("/blog/legacy-guide");
  });

  it("shows the prototype-style missing state for an unpublished/unknown slug", async () => {
    window.history.pushState({}, "", "/blog/missing-guide");
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo | URL) => {
        if (String(input) === "/api/content/posts/missing-guide") {
          return Promise.resolve(jsonResponse({ status: 404, body: { detail: "Post not found" } }));
        }
        return Promise.reject(new Error(`unexpected fetch ${String(input)}`));
      }),
    );

    window.eval(connector);

    await waitFor(() =>
      expect(document.getElementById("artHead")?.textContent).toContain(
        "That guide is not here.",
      ),
    );
    expect(document.getElementById("indexSec")?.style.display).toBe("none");
  });
});

describe("clean public blog article routing", () => {
  it("serves /blog/:slug directly in development and production nginx", () => {
    const viteConfig = readFileSync(path.resolve(process.cwd(), "vite.config.ts"), "utf8");
    const nginxConfig = readFileSync(path.resolve(process.cwd(), "nginx.conf"), "utf8");
    expect(viteConfig).toContain('sendCloneHtml(res, "blog.html")');
    expect(viteConfig).toContain("const blogAsset = pathname.match");
    expect(viteConfig).not.toContain('Location", `/blog.html?post=');
    expect(nginxConfig).toContain("location ~ ^/blog/([^/]+)/?$");
    expect(nginxConfig).toContain("location ~ ^/blog/(.+\\..+)$");
    expect(nginxConfig).toContain("try_files /blog.html =404;");
    expect(nginxConfig).not.toContain("return 302 /blog.html?post=");
  });
});
