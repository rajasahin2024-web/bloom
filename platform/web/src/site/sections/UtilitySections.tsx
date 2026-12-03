import { Cap, Inline } from "./shared";
import { ImageSlot } from "./ImageSlot";

interface LinkCard {
  title: string;
  body: string;
  href: string;
  icon?: string;
}

const icon = (name = "seedling") => <i className={`fa-solid fa-${name}`} aria-hidden="true" />;

/** Prototype `.wn` footer-adjacent navigation rail. */
export function WhereNextSection({ props }: { props: { heading?: string; items?: LinkCard[] } }) {
  const items = props.items ?? [];
  return (
    <section className="wn" aria-label="Where next">
      <div className="wrap">
        <div className="wn-hd"><div className="eb">{props.heading ?? "Where next"}</div></div>
        <div className="wn-g">
          {items.map((item) => (
            <a className="wn-c" href={item.href} key={`${item.href}-${item.title}`}>
              <span className="wn-ic">{icon(item.icon)}</span>
              <span className="wn-tx"><b>{item.title}</b><span>{item.body}</span></span>
              <i className="fa-solid fa-arrow-right wn-ar" aria-hidden="true" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

interface LegalBlock {
  title: string;
  body?: string;
  bullets?: string[];
}

/** Readable legal document page used for /privacy and /terms. */
export function LegalPageSection({ props }: { props: { eyebrow?: string; heading?: string; lead?: string; blocks?: LegalBlock[] } }) {
  return (
    <section className="sec" style={{ paddingTop: 64 }}>
      <div className="wrap" style={{ maxWidth: 820 }}>
        <div className="rv">
          <div className="eb">{props.eyebrow ?? "Legal"}</div>
          <h1 style={{ fontFamily: "var(--display)", fontSize: 38, fontWeight: 800, letterSpacing: "-1.4px", lineHeight: 1.12, marginBottom: 16 }}><Inline text={props.heading} /></h1>
          {props.lead && <p className="lead"><Inline text={props.lead} /></p>}
        </div>
        {(props.blocks ?? []).map((block, index) => (
          <div className="card rv" style={{ marginTop: index === 0 ? 30 : 14 }} key={block.title}>
            <div style={{ padding: "26px 30px" }}>
              <h2 style={{ fontFamily: "var(--display)", fontSize: 20, fontWeight: 700, letterSpacing: "-.4px", marginBottom: 12 }}>{block.title}</h2>
              {block.body && <p style={{ fontSize: 14.5, color: "var(--ink-3)", lineHeight: 1.8 }}><Inline text={block.body} /></p>}
              {block.bullets && <ul style={{ margin: 0, paddingLeft: 20, display: "grid", gap: 10 }}>{block.bullets.map((bullet) => <li key={bullet} style={{ fontSize: 14.5, color: "var(--ink-3)", lineHeight: 1.75 }}><Inline text={bullet} /></li>)}</ul>}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/** Custom public 404 content matching prototype/404.html. */
export function NotFoundSection({ props }: { props: { eyebrow?: string; heading?: string; lead?: string; items?: LinkCard[]; home_label?: string } }) {
  return (
    <section className="sec" style={{ paddingTop: 64 }}>
      <div className="wrap" style={{ maxWidth: 660 }}>
        <div className="rv" style={{ textAlign: "center" }}>
          <div className="eb" style={{ justifyContent: "center" }}>{props.eyebrow ?? "Error 404"}</div>
          <h1 style={{ fontFamily: "var(--display)", fontSize: 44, fontWeight: 800, letterSpacing: "-1.4px", lineHeight: 1.12, marginBottom: 16 }}><Inline text={props.heading} /></h1>
          <p className="lead" style={{ marginInline: "auto" }}><Inline text={props.lead} /></p>
        </div>
        <div className="grid g2 rv" style={{ marginTop: 34, textAlign: "left" }}>
          {(props.items ?? []).map((item) => (
            <a className="card" href={item.href} key={item.href} style={{ display: "flex", gap: 14, alignItems: "flex-start", padding: "20px 22px", textDecoration: "none" }}>
              <div style={{ width: 38, height: 38, flex: "0 0 38px", borderRadius: 12, background: "var(--leaf-100)", color: "var(--leaf-700)", display: "grid", placeItems: "center", fontSize: 14 }}>{icon(item.icon)}</div>
              <div><b style={{ fontSize: 14.5, color: "var(--ink)", display: "block", marginBottom: 4 }}>{item.title}</b><span style={{ fontSize: 12.5, color: "var(--ink-4)", lineHeight: 1.55 }}>{item.body}</span></div>
            </a>
          ))}
        </div>
        <div style={{ textAlign: "center", marginTop: 34 }}><a className="btn btn-p btn-lg" href="/">{icon("house")} {props.home_label ?? "Back to the homepage"}</a></div>
      </div>
    </section>
  );
}

/** Simple package-builder hero (.pk-hero) from prototype/packages.html. */
export function PackageHeroSection({ props }: { props: { eyebrow?: string; heading?: string; lead?: string; primary_label?: string; secondary_label?: string } }) {
  return (
    <header className="pk-hero">
      <div className="wrap">
        <div className="eb">{props.eyebrow ?? "Flexible English Test Preparation Packages"}</div>
        <h1><Inline text={props.heading ?? "Build your own <em>preparation</em> programme."} /></h1>
        <p className="lead"><Inline text={props.lead ?? "IELTS, TOEFL iBT or OET. Choose your level, the skills you want to fix, how many live classes you need and the teacher you want — and see every euro of the price before you enrol."} /></p>
        <div className="pk-jump">
          <a className="btn btn-p btn-lg" href="#build">{icon("sliders")} {props.primary_label ?? "Start building"}</a>
          <a className="btn btn-ghost btn-lg" href="#services">{props.secondary_label ?? "Just one service"}</a>
        </div>
      </div>
    </header>
  );
}

interface PhotoBandItem {
  media_url?: string;
  placeholder?: string;
  caption?: string;
  sub?: string;
}

/** Prototype `.pband` photo strip, used immediately below the careers hero. */
export function PhotoBandSection({ props }: { props: { items?: PhotoBandItem[]; columns?: number } }) {
  const items = props.items ?? [];
  return (
    <section className="sec tight" style={{ paddingTop: 40, paddingBottom: 10 }}>
      <div className="wrap rv">
        <div className="pband" style={{ gridTemplateColumns: `repeat(${props.columns ?? (items.length || 1)},1fr)` }}>
          {items.map((item, index) => (
            <div className="ph" key={`${item.caption}-${index}`}>
              <ImageSlot shape="rect" src={item.media_url} placeholder={item.placeholder ?? "Team photograph"} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
              {(item.caption || item.sub) && <Cap>{item.caption}{item.sub && <small>{item.sub}</small>}</Cap>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
