/**
 * Public-site runtime — TypeScript port of the prototype's progressive
 * enhancement layer: sticky nav, IntersectionObserver reveals, stat count-up
 * and small motion affordances. Everything is decorative and degrades to
 * visible/static content when observers or fine pointers are unavailable.
 */
let countIO: IntersectionObserver | null = null;
let revealIO: IntersectionObserver | null = null;
let scrollBound = false;
let magicBound = false;
const revealed = new WeakSet<Element>();

function siteRoots(): HTMLElement[] {
  return Array.from(document.querySelectorAll<HTMLElement>(".site-root"));
}

function setupStickyNav(): void {
  if (scrollBound) return;
  const nav = document.getElementById("siteNav");
  if (!nav) return;
  const onScroll = () => nav.classList.toggle("stuck", window.scrollY > 12);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  scrollBound = true;
}

function setupScrollReveal(): void {
  const roots = siteRoots();
  if (!roots.length) return;
  const items = Array.from(document.querySelectorAll<HTMLElement>(".rv:not(.in)"));
  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => {
      el.setAttribute("data-rv-in", "true");
      el.classList.add("in");
    });
    return;
  }
  roots.forEach((root) => root.classList.add("js-reveal"));
  if (!revealIO) {
    revealIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.setAttribute("data-rv-in", "true");
          entry.target.classList.add("in");
          revealIO?.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px" },
    );
  }
  items.forEach((el, i) => {
    if (revealed.has(el)) return;
    revealed.add(el);
    el.style.transitionDelay = `${(i % 4) * 70}ms`;
    revealIO?.observe(el);
  });
}

function setupCountUp(): void {
  const strips = Array.from(document.querySelectorAll<HTMLElement>(".strip"));
  if (!strips.length || !("IntersectionObserver" in window)) return;
  if (countIO) countIO.disconnect();
  countIO = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        countIO?.unobserve(entry.target);
        entry.target.querySelectorAll("b").forEach((b) => {
          const raw = b.textContent?.trim() ?? "";
          const m = raw.match(/^([+]?)([\d,.]+)(%?)$/);
          if (!m) return;
          const dec = m[2].includes(".") ? 1 : 0;
          const end = parseFloat(m[2].replace(/,/g, ""));
          let t0: number | null = null;
          const step = (ts: number) => {
            if (t0 === null) t0 = ts;
            const p = Math.min(1, (ts - t0) / 1100);
            const v = end * (1 - Math.pow(1 - p, 3));
            b.textContent =
              m[1] +
              (dec ? v.toFixed(1) : Math.round(v).toLocaleString()) +
              m[3];
            if (p < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        });
      }),
    { threshold: 0.4 },
  );
  strips.forEach((strip) => countIO?.observe(strip));
}

/**
 * Spotlight, shine, ripple and word-reveal micro-interactions. Unlike the
 * prototype script this is installed once through event delegation, so React
 * can replace page content without leaking per-element listeners.
 */
function setupMagic(): void {
  if (magicBound || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  magicBound = true;
  const fine = window.matchMedia("(hover:hover) and (pointer:fine)").matches;
  const cardSelector = ".feat,.plan,.unic,.facc,.tcard,.pk-cat,.pk-svc,.pk-pack,.jr-st,.post,.card,.pb-opt,.uni";

  if (fine) {
    document.addEventListener(
      "pointermove",
      (event) => {
        const target = event.target as Element | null;
        const card = target?.closest?.(cardSelector) as HTMLElement | null;
        if (!card) return;
        if (!card.dataset.mg) {
          card.dataset.mg = "1";
          card.classList.add("mg");
          if (getComputedStyle(card).position === "static") card.style.position = "relative";
          const glow = document.createElement("span");
          glow.className = "mg-glow";
          glow.setAttribute("aria-hidden", "true");
          card.appendChild(glow);
        }
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
        card.style.setProperty("--my", `${event.clientY - rect.top}px`);
      },
      { passive: true },
    );
  }

  const decorateButton = (button: HTMLElement) => {
    if (button.dataset.mag) return;
    button.dataset.mag = "1";
    button.classList.add("mgb");
    const shine = document.createElement("span");
    shine.className = "mg-shine";
    shine.setAttribute("aria-hidden", "true");
    button.appendChild(shine);
    if (!fine) return;
    button.addEventListener("pointermove", (event) => {
      const rect = button.getBoundingClientRect();
      const x = (event.clientX - rect.left - rect.width / 2) * 0.18;
      const y = (event.clientY - rect.top - rect.height / 2) * 0.28;
      button.style.translate = `${x}px ${y}px`;
    });
    button.addEventListener("pointerleave", () => {
      button.style.translate = "";
    });
  };

  const decorateButtons = () =>
    document
      .querySelectorAll<HTMLElement>(".btn-lg,.btn-p:not(.btn-sm)")
      .forEach(decorateButton);
  decorateButtons();
  window.setTimeout(decorateButtons, 700);

  document.addEventListener("pointerdown", (event) => {
    const target = event.target as Element | null;
    const button = target?.closest?.(".btn") as HTMLElement | null;
    if (!button) return;
    const rect = button.getBoundingClientRect();
    const diameter = Math.max(rect.width, rect.height) * 2;
    const ripple = document.createElement("span");
    ripple.className = "mg-rip";
    ripple.style.width = ripple.style.height = `${diameter}px`;
    ripple.style.left = `${event.clientX - rect.left - diameter / 2}px`;
    ripple.style.top = `${event.clientY - rect.top - diameter / 2}px`;
    if (getComputedStyle(button).position === "static") button.style.position = "relative";
    button.style.overflow = "hidden";
    button.appendChild(ripple);
    window.setTimeout(() => ripple.remove(), 650);
  });
}

export function initSiteRuntime(): void {
  setupStickyNav();
  setupScrollReveal();
  setupCountUp();
  setupMagic();
}
