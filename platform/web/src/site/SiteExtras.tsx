import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

const COOKIE_KEY = "bloom_cookie_ok";

function pageContext(pathname: string): string {
  if (pathname.startsWith("/courses") || pathname.startsWith("/packages")) return "your courses and pricing";
  if (pathname.startsWith("/medical")) return "OET and medical registration";
  if (pathname.startsWith("/abroad")) return "studying abroad";
  if (pathname.startsWith("/careers")) return "working at Bloom";
  return "IELTS preparation";
}

/** Scroll progress bar — port of the prototype's bloom-site-cms.js widget. */
function ScrollProgress() {
  useEffect(() => {
    const el = document.getElementById("scrollProg");
    if (!el) return;
    const update = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      el.style.transform = `scaleX(${h > 0 ? Math.min(1, window.scrollY / h) : 0})`;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return <div id="scrollProg" aria-hidden="true" />;
}

/** WhatsApp floating contact CTA, context-aware like the prototype. */
function WhatsAppFloat() {
  const { pathname } = useLocation();
  const number = "919008041720";
  const text = `Hello Bloom, I found you on your website and I would like to ask about ${pageContext(pathname)}.`;
  return (
    <a
      id="waFloat"
      href={`https://wa.me/${number}?text=${encodeURIComponent(text)}`}
      target="_blank"
      rel="noopener"
      aria-label="Message Bloom on WhatsApp"
    >
      <i className="fa-brands fa-whatsapp" aria-hidden="true" />
      <span>Chat with us</span>
    </a>
  );
}

/** Cookie notice — the only intentional localStorage use ported from the prototype. */
function CookieNotice() {
  const [visible, setVisible] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    try {
      setVisible(!window.localStorage.getItem(COOKIE_KEY));
    } catch {
      setVisible(false);
    }
  }, []);

  if (!visible) return null;
  return (
    <div id="cookieBar" style={leaving ? { transform: "translateY(120%)" } : undefined}>
      <div className="cb-in">
        <div className="cb-tx">
          <b>We keep this simple.</b> One cookie to keep you signed in, and your study
          progress saved on your own device. No advertising trackers.{" "}
          <a href="/privacy">Read the policy</a>.
        </div>
        <button
          className="btn btn-p btn-sm"
          type="button"
          onClick={() => {
            try {
              window.localStorage.setItem(COOKIE_KEY, "1");
            } catch {
              /* private mode — dismiss for this session only */
            }
            setLeaving(true);
            window.setTimeout(() => setVisible(false), 300);
          }}
        >
          Got it
        </button>
      </div>
    </div>
  );
}

export function SiteExtras() {
  return (
    <>
      <ScrollProgress />
      <WhatsAppFloat />
      <CookieNotice />
    </>
  );
}
