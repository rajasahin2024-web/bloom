#!/usr/bin/env node
/**
 * Preserve the React application entry separately from the public prototype
 * home document in production builds.
 *
 * Vite emits index.html as the React entry. The home page is React-owned
 * because it is CMS-driven and section-editable; we additionally copy the
 * same entry to app.html for extensionless nginx fallbacks (/admin, /setup).
 * The generated prototype home remains available as prototype-index.html
 * for comparison and rollback, but is no longer the public `/` document.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dist = path.resolve(__dirname, "../dist");
const reactEntry = path.join(dist, "index.html");
const appEntry = path.join(dist, "app.html");
const publicHome = path.join(dist, "prototype-index.html");

for (const file of [reactEntry, publicHome]) {
  if (!fs.existsSync(file)) throw new Error(`Missing build output: ${path.basename(file)}`);
}

fs.copyFileSync(reactEntry, appEntry);
console.log("Finalized public build: React entry at index.html and app.html; static home preserved as prototype-index.html.");
