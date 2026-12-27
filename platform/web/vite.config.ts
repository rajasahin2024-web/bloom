import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { viteStaticCopy } from "vite-plugin-static-copy";
import fs from "node:fs";
import path from "node:path";
import type { ServerResponse } from "node:http";
import type { Connect, Plugin, PreviewServer, ViteDevServer } from "vite";

const reactOwnedPublicPages = new Set(["ielts"]);

const publicClonePages = new Set([
  "platform",
  "courses",
  "packages",
  "results",
  "abroad",
  "medical",
  "about",
  "blog",
  "careers",
  "contact",
  "privacy",
  "terms",
  "login",
  "404",
]);

function sendCloneHtml(res: ServerResponse, file: string, status = 200) {
  try {
    const html = fs.readFileSync(path.resolve(__dirname, "public", file));
    res.statusCode = status;
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache");
    res.end(html);
  } catch {
    res.statusCode = 500;
    res.end(`Missing generated public clone page: ${file}`);
  }
}

/* Serve the exact static prototype documents before the React SPA. Home and
   IELTS are deliberately excluded: React owns them as CMS-driven editable
   pages. Other public marketing pages remain full static documents so their
   prototype CSS/JS cannot leak into admin. */
function publicPrototypeClonePlugin(): Plugin {
  const handler: Connect.NextHandleFunction = (req, res, next) => {
    if (req.method !== "GET" && req.method !== "HEAD") return next();
    const url = new URL(req.url ?? "/", "http://local");
    let pathname: string;
    try {
      pathname = decodeURIComponent(url.pathname);
    } catch {
      return next();
    }

    // The exact-clone documents use document-relative asset URLs. Once an
    // article is served at /blog/<slug>, those URLs resolve below /blog/ —
    // map that one compatibility prefix back onto the real public assets.
    const blogAsset = pathname.match(/^\/blog\/(.+\..+)$/);
    if (blogAsset && !blogAsset[1].split("/").includes("..")) {
      req.url = `/${blogAsset[1]}${url.search}`;
      return next();
    }

    const blogPost = pathname.match(/^\/blog\/([^/]+)\/?$/);
    if (blogPost) {
      // Clean article URLs serve the same static document directly; the
      // live-CMS connector reads the slug from the path. Legacy ?post= links
      // remain supported inside that document.
      sendCloneHtml(res, "blog.html");
      return;
    }

    const withoutSlash = pathname.replace(/^\//, "").replace(/\/$/, "");
    if (withoutSlash === "ielts.html") {
      res.statusCode = 308;
      res.setHeader("Location", `/ielts${url.search}`);
      res.end();
      return;
    }
    const pageName = withoutSlash.endsWith(".html")
      ? withoutSlash.slice(0, -".html".length)
      : withoutSlash;
    if (!withoutSlash.includes("/") && publicClonePages.has(pageName)) {
      sendCloneHtml(res, `${pageName}.html`);
      return;
    }

    // Unknown extensionless public URLs use the prototype's designed 404.
    // React-owned application routes and build/dev internals are excluded so
    // admin, setup, API proxying, assets and HMR continue unchanged.
    const reserved =
      pathname.startsWith("/admin") ||
      pathname.startsWith("/setup") ||
      pathname.startsWith("/api") ||
      pathname.startsWith("/@") ||
      pathname.startsWith("/src") ||
      pathname.startsWith("/node_modules") ||
      pathname.startsWith("/tinymce") ||
      pathname.startsWith("/assets") ||
      pathname.startsWith("/site");
    const hasExtension = path.posix.basename(pathname).includes(".");
    if (!hasExtension && !reserved && pathname !== "/" && !reactOwnedPublicPages.has(pageName)) {
      sendCloneHtml(res, "404.html", 404);
      return;
    }
    next();
  };
  return {
    name: "serve-public-prototype-clone",
    configureServer(server: ViteDevServer) {
      server.middlewares.use(handler);
    },
    configurePreviewServer(server: PreviewServer) {
      server.middlewares.use(handler);
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    publicPrototypeClonePlugin(),
    react(),
    // Self-hosted TinyMCE (GPL, no cloud key): serve the package assets at
    // /tinymce/* in dev and copy them into the build output.
    viteStaticCopy({
      targets: [
        {
          src: "node_modules/tinymce/**/*",
          dest: "tinymce",
          rename: { stripBase: 2 }, // drop node_modules/tinymce/
        },
      ],
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    host: "0.0.0.0",
    port: 5173,
    strictPort: true,
    // Same-origin API calls in dev: the browser only ever talks to :5173,
    // so the dev server works over LAN/public IP without exposing :8000.
    proxy: {
      "/api": {
        // Inside docker-compose the API is reached by service name; on the
        // host it's localhost:8000.
        target: process.env.API_PROXY_TARGET ?? "http://localhost:8000",
        changeOrigin: true,
      },
      // Crawler-facing files are served by the API — proxy them so the dev
      // preview answers /sitemap.xml, /robots.txt and /llms.txt on :5173.
      "/sitemap.xml": {
        target: process.env.API_PROXY_TARGET ?? "http://localhost:8000",
        changeOrigin: true,
      },
      "/robots.txt": {
        target: process.env.API_PROXY_TARGET ?? "http://localhost:8000",
        changeOrigin: true,
      },
      "/llms.txt": {
        target: process.env.API_PROXY_TARGET ?? "http://localhost:8000",
        changeOrigin: true,
      },
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test-setup.ts"],
    passWithNoTests: true,
  },
});
