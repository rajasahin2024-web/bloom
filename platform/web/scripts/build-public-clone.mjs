#!/usr/bin/env node
/**
 * Build the public marketing-site clone from the client prototype.
 *
 * The generated pages are static documents served before the React SPA. This
 * is deliberate: the prototype's CSS and imperative vanilla-JS behaviour are
 * document-scoped, so serving them as complete documents gives exact visual
 * and behavioural parity without leaking those global selectors into admin.
 *
 * Navbar/mobile-menu/footer markup is extracted once from the prototype home
 * page into platform/web/site-shared/ and that one canonical copy is then
 * injected into every generated page. The prototype directory is only read;
 * it is never modified.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const webRoot = path.resolve(__dirname, "..");
const repoRoot = path.resolve(webRoot, "../..");
const prototypeRoot = path.join(repoRoot, "prototype");
const publicRoot = path.join(webRoot, "public");
const sharedRoot = path.join(webRoot, "site-shared");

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

const cssFiles = [
  "bloom-site.css",
  "bloom-site-2.css",
  "bloom-pagefx.css",
  "bloom-platform.css",
  "bloom-testi.css",
  "bloom-hero.css",
  "bloom-courses.css",
  "bloom-courses-fx.css",
  "bloom-packages.css",
  "bloom-results.css",
];

const jsFiles = [
  "bloom-cms-data.js",
  "bloom-pkg-data.js",
  "bloom-data-core.js",
  "bloom-data-hr.js",
  "bloom-data-ops.js",
  "image-slot.js",
  "bloom-site.js",
  "bloom-site-cms.js",
  "bloom-pagefx.js",
  "bloom-platform.js",
  "bloom-testi.js",
  "bloom-magic.js",
  "bloom-hero.js",
  "bloom-courses.js",
  "bloom-packages.js",
  "bloom-courses-fx.js",
  "bloom-results.js",
];

const rootAssets = [
  "favicon-32.png",
  "apple-touch-icon.png",
  "icon-192.png",
  "icon-512.png",
  "manifest.webmanifest",
  ".image-slots.state.json",
];

const imageAssets = [
  "bloom-mark.png",
  "login-hero.jpg",
  "hq-building.jpeg",
  "og-card.png",
];

function readProto(name) {
  return fs.readFileSync(path.join(prototypeRoot, name), "utf8");
}

function copyProto(name, destName = name) {
  const src = path.join(prototypeRoot, name);
  const dest = path.join(publicRoot, destName);
  if (!fs.existsSync(src)) throw new Error(`Missing prototype file: ${name}`);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
}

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
    if (depth === 0) {
      const end = tokenRe.lastIndex;
      return { start, end, html: source.slice(start, end) };
    }
  }
  throw new Error(`Unclosed <${tag}> element in prototype page`);
}

function replaceElement(source, startPattern, tag, replacement) {
  const found = findElement(source, startPattern, tag);
  if (!found) return source;
  return source.slice(0, found.start) + replacement + source.slice(found.end);
}

function extractChrome() {
  const home = readProto("index.html");
  const nav = findElement(home, /<nav\b[^>]*id=["']siteNav["'][^>]*>/i, "nav");
  const mob = findElement(home, /<div\b[^>]*class=["'][^"']*\bmob\b[^"']*["'][^>]*id=["']mob["'][^>]*>/i, "div")
    ?? findElement(home, /<div\b[^>]*id=["']mob["'][^>]*>/i, "div");
  const footer = findElement(home, /<footer\b[^>]*class=["'][^"']*\bfoot\b/i, "footer");
  if (!nav || !mob || !footer) throw new Error("Could not extract shared prototype chrome");
  return {
    nav: nav.html,
    mob: mob.html,
    footer: footer.html.replaceAll('href="Bloom.html"', 'href="/admin"'),
  };
}

function adaptPackageCheckout() {
  const file = path.join(publicRoot, "bloom-packages.js");
  let source = fs.readFileSync(file, "utf8");

  const payDialogStart = source.indexOf("  function payDialog(");
  const payDialogEnd = source.indexOf("  /* single service checkout */", payDialogStart);
  if (payDialogStart < 0 || payDialogEnd < 0) throw new Error("Could not remove prototype card-payment dialog");
  source = source.slice(0, payDialogStart) + source.slice(payDialogEnd);

  const servicePayment = /      payDialog\(q\.total, s\.name, \(\) => \{[\s\S]*?\n      \}\);\n/;
  if (!servicePayment.test(source)) throw new Error("Could not find service payment checkout call");
  source = source.replace(servicePayment, `      const o = record('service', { adds:{ [id]:qty } }, who, q, 'later');\n      overlay(\`<div class="bd pb-done"><div class="ring"><i class="fa-solid fa-check"></i></div><h3 style="font-size:22px">Enquiry received</h3>\n        <p style="font-size:13.5px;color:var(--ink-3);margin-top:8px">\${esc(s.name)} × \${qty}. No payment has been taken; a tutor will contact you within one working day to schedule it.</p>\n        <div class="ref">\${o.ref}</div><div><button class="btn btn-p" data-x>Done</button></div></div>\`);\n`);

  source = source.replace("pay:'deposit'", "pay:'later'");
  source = source.replace(
    'Continue to payment <i class="fa-solid fa-arrow-right"></i>',
    'Send enquiry <i class="fa-solid fa-paper-plane"></i>',
  );
  const payOptionLines = /          \$\{po\('deposit'[^\n]*\n          \$\{po\('full'[^\n]*\n/;
  if (!payOptionLines.test(source)) throw new Error("Could not remove card-payment package options");
  source = source.replace(payOptionLines, "");

  fs.writeFileSync(file, source);
}

function canonicalise(documentHtml, chrome) {
  let out = documentHtml;
  const sourceNav = findElement(out, /<nav\b[^>]*id=["']siteNav["'][^>]*>/i, "nav");
  const activeHref = sourceNav?.html.match(/<a\s+href=["']([^"']+)["']\s+class=["']on["']/i)?.[1];
  let nav = chrome.nav;
  if (activeHref) {
    nav = nav.replace(
      new RegExp(`<a\\s+href=["']${activeHref.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}["']`, "i"),
      (match) => `${match} class="on"`,
    );
  }
  out = replaceElement(out, /<nav\b[^>]*id=["']siteNav["'][^>]*>/i, "nav", nav);
  out = replaceElement(out, /<div\b[^>]*id=["']mob["'][^>]*>/i, "div", chrome.mob);
  out = replaceElement(out, /<footer\b[^>]*class=["'][^"']*\bfoot\b/i, "footer", chrome.footer);
  return out;
}

function main() {
  fs.mkdirSync(publicRoot, { recursive: true });
  fs.mkdirSync(sharedRoot, { recursive: true });
  fs.mkdirSync(path.join(publicRoot, "assets"), { recursive: true });

  const chrome = extractChrome();
  fs.writeFileSync(path.join(sharedRoot, "public-nav.html"), `${chrome.nav}\n`);
  fs.writeFileSync(path.join(sharedRoot, "public-mobile-nav.html"), `${chrome.mob}\n`);
  fs.writeFileSync(path.join(sharedRoot, "public-footer.html"), `${chrome.footer}\n`);

  for (const page of pages) {
    const source = readProto(`${page}.html`);
    const html = canonicalise(source, chrome);
    const outputName = page === "index" ? "prototype-index.html" : `${page}.html`;
    fs.writeFileSync(path.join(publicRoot, outputName), html);
  }

  for (const file of [...cssFiles, ...jsFiles, ...rootAssets]) copyProto(file);
  for (const file of imageAssets) copyProto(path.posix.join("assets", file));
  adaptPackageCheckout();

  console.log(`Generated ${pages.length} static public pages from prototype.`);
  console.log(`Shared chrome: ${path.relative(repoRoot, sharedRoot)}`);
}

main();
