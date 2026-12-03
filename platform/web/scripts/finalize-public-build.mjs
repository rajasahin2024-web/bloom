#!/usr/bin/env node
/**
 * Preserve the React application entry separately from the public prototype
 * home document in production builds.
 *
 * Vite must emit index.html as the React entry during the build. The public
 * prototype, however, uses index.html as its home link target. After the
 * build we therefore keep the React entry at app.html (used only as the
 * nginx fallback for /admin and /setup) and replace dist/index.html with the
 * generated prototype home document.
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
fs.copyFileSync(publicHome, reactEntry);
console.log("Finalized public build: React entry at app.html; index.html is prototype home.");
