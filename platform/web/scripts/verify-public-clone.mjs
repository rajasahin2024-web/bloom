#!/usr/bin/env node
/**
 * Verify the generated public-site clone against the client prototype.
 *
 * The page bodies must match byte-for-byte once the centralised nav/mobile
 * nav/footer chrome is removed. Chrome itself is allowed to centralise small
 * per-page drift in the prototype (active nav state is preserved separately).
 * Also verifies every local stylesheet/script/image referenced by the pages
 * exists in platform/web/public.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const webRoot = path.resolve(__dirname, "..");
const repoRoot = path.resolve(webRoot, "../..");
const prototypeRoot = path.join(repoRoot, "prototype");
const publicRoot = path.join(webRoot, "public");

const pages = [
  "index",
  "ielts",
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
];

function findElement(source, startPattern, tag) {
  const startMatch = startPattern.exec(source);
  if (!startMatch) return null;
  const start = startMatch.index;
  const tokenRe = new RegExp(`<\\/?${tag}\\b[^>]*>`, "gi");
  tokenRe.lastIndex = start;
  let depth = 0;
  let match;
  while ((match = tokenRe.exec(source))) {
    const token = match[0];
    const closing = token.startsWith("</");
    const selfClosing = /\/\s*>$/.test(token);
    if (!closing && !selfClosing) depth += 1;
    if (closing) depth -= 1;
    if (depth === 0) return { start, end: tokenRe.lastIndex };
  }
  throw new Error(`Unclosed <${tag}> while verifying clone`);
}

function removeElement(source, startPattern, tag) {
  const found = findElement(source, startPattern, tag);
  if (!found) return source;
  return source.slice(0, found.start) + source.slice(found.end);
}

function stripChrome(html) {
  let out = html;
  out = removeElement(out, /<nav\b[^>]*id=["']siteNav["'][^>]*>/i, "nav");
  out = removeElement(out, /<div\b[^>]*id=["']mob["'][^>]*>/i, "div");
  out = removeElement(out, /<footer\b[^>]*class=["'][^"']*\bfoot\b/i, "footer");
  return out;
}

function localRefs(html) {
  const refs = [];
  for (const match of html.matchAll(/<(?:link|script|img)\b[^>]*(?:href|src)=["']([^"']+)["']/gi)) {
    const ref = match[1];
    if (/^(?:https?:|mailto:|tel:|#|data:)/i.test(ref)) continue;
    if (ref.endsWith(".html") || ref.includes(".html?") || ref.includes(".html#")) continue;
    if (ref === "sitemap.xml" || ref === "manifest.webmanifest") continue;
    refs.push(ref.split(/[?#]/, 1)[0]);
  }
  return refs;
}

const failures = [];
const rows = [];
for (const page of pages) {
  const sourceName = `${page}.html`;
  const cloneName = page === "index" ? "prototype-index.html" : sourceName;
  const sourcePath = path.join(prototypeRoot, sourceName);
  const clonePath = path.join(publicRoot, cloneName);
  if (!fs.existsSync(clonePath)) {
    failures.push(`${page}: missing generated ${cloneName}`);
    continue;
  }
  const source = fs.readFileSync(sourcePath, "utf8");
  const clone = fs.readFileSync(clonePath, "utf8");
  const sameBody = stripChrome(source) === stripChrome(clone);
  if (!sameBody) failures.push(`${page}: non-chrome page markup differs`);
  const generatedNav = findElement(clone, /<nav\b[^>]*id=["']siteNav["'][^>]*>/i, "nav");
  if (generatedNav && /href=["'][^"']+\.html(?:[?#][^"']*)?["']/i.test(clone.slice(generatedNav.start, generatedNav.end))) {
    failures.push(`${page}: generated desktop nav still uses .html links`);
  }
  const generatedMob = findElement(clone, /<div\b[^>]*id=["']mob["'][^>]*>/i, "div");
  if (generatedMob && /href=["'][^"']+\.html(?:[?#][^"']*)?["']/i.test(clone.slice(generatedMob.start, generatedMob.end))) {
    failures.push(`${page}: generated mobile nav still uses .html links`);
  }
  const missing = [...new Set(localRefs(clone))].filter((ref) => {
    if (ref === "Bloom.html") return false; // legacy staff-portal link, not a rendered asset
    return !fs.existsSync(path.join(publicRoot, ref));
  });
  if (missing.length) failures.push(`${page}: missing local assets ${missing.join(", ")}`);
  rows.push(`${page.padEnd(10)} body=${sameBody ? "exact" : "DIFF"} assets=${missing.length ? `missing ${missing.length}` : "ok"}`);
}

for (const required of [
  "bloom-site.css",
  "bloom-site.js",
  "image-slot.js",
  ".image-slots.state.json",
  "assets/bloom-mark.png",
]) {
  if (!fs.existsSync(path.join(publicRoot, required))) failures.push(`missing shared asset ${required}`);
}

/* The generated CMS data asset deliberately carries one platform addition:
   the live blog connector. Page markup stays exact, but regression-proof the
   connector so a future regeneration cannot silently revert /blog to fixture
   or browser-localStorage posts. */
const generatedCmsDataPath = path.join(publicRoot, "bloom-cms-data.js");
if (fs.existsSync(generatedCmsDataPath)) {
  const generatedCmsData = fs.readFileSync(generatedCmsDataPath, "utf8");
  if (!generatedCmsData.includes("live public blog connector")) {
    failures.push("bloom-cms-data.js: missing live public blog connector");
  }
  if (!generatedCmsData.includes("/api/content/posts")) {
    failures.push("bloom-cms-data.js: live connector does not use /api/content/posts");
  }
}

console.log(rows.join("\n"));
if (failures.length) {
  console.error(`\nPublic clone verification failed:\n- ${failures.join("\n- ")}`);
  process.exit(1);
}
console.log(`\nVerified ${pages.length}/16 public pages: non-chrome markup exact; shared chrome centralised; local assets present.`);
