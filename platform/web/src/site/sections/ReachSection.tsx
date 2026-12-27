import { Head, Section } from "./shared";

interface ReachProps {
  eyebrow?: string;
  heading: string;
  lead?: string;
  items: { label: string; value: string; pct?: number; flag?: string }[];
  stats?: { value: string; label: string }[];
}

export function ReachSection({ props }: { props: ReachProps }) {
  const { eyebrow, heading, lead, items, stats } = props;
  return (
    <Section variant="dark" id="reach">
      <Head eyebrow={eyebrow ?? "Our reach"} heading={heading} lead={lead} />
      <div className="reach">
        <div className="mapwrap rv" style={{ minHeight: 340 }}>
          <svg viewBox="0 0 640 320" style={{ width: "100%", height: "auto", opacity: 0.42 }}>
            <path fill="none" stroke="#a3d199" strokeWidth="1.1" d="M60 96c14-13 34-19 52-14 12 4 20 14 33 15 15 1 27-9 42-9 12 0 22 7 33 11 14 5 30 4 44-2M118 150c22-6 46-2 66 8 15 8 27 20 43 25 20 6 41 0 61-5M200 210c26-9 55-7 80 5 18 8 33 21 52 27M330 84c20-11 44-14 66-9 17 4 31 15 48 19 20 5 41 0 61-6 18-5 38-8 55-1M370 148c25-8 52-6 76 4 19 8 35 21 55 26 22 6 45 3 66-4M420 214c22-7 46-5 67 5 16 8 30 20 47 25" />
          </svg>
          <span className="dot" style={{ width: 12, height: 12, left: "22%", top: "27%", background: "var(--amber)" }} />
          <span className="dot" style={{ width: 10, height: 10, left: "63%", top: "47%", animationDelay: ".4s" }} />
          <span className="dot" style={{ width: 11, height: 11, left: "76%", top: "39%", animationDelay: ".8s" }} />
          <span className="dot" style={{ width: 9, height: 9, left: "58%", top: "56%", animationDelay: "1.2s" }} />
          <span className="dot" style={{ width: 8, height: 8, left: "70%", top: "62%", animationDelay: "1.6s" }} />
          <span className="dot" style={{ width: 8, height: 8, left: "35%", top: "58%", animationDelay: "2s" }} />
          <span className="dot" style={{ width: 7, height: 7, left: "18%", top: "63%", animationDelay: "2.4s" }} />
          <div style={{ position: "absolute", left: "22%", top: "27%", transform: "translate(16px,-8px)", fontSize: "10.5px", fontWeight: 800, color: "var(--amber)", letterSpacing: ".4px" }}>
            MANCHESTER · HQ
          </div>
        </div>
        <div className="rv">
          <div className="countries">
            {items.map((it, i) => (
              <div key={i} className="crow">
                <span className="fl">{it.flag || "🌍"}</span>
                <span className="nm">{it.label}</span>
                <div className="bar">
                  <i style={{ width: `${it.pct ?? 60}%`, background: i === items.length - 1 ? "rgba(255,255,255,.32)" : "var(--leaf-300)" }} />
                </div>
                <span className="n">{it.value}</span>
              </div>
            ))}
          </div>
          {(stats ?? []).length > 0 && (
            <div style={{ display: "flex", gap: 26, flexWrap: "wrap", marginTop: 32, paddingTop: 26, borderTop: "1px solid rgba(255,255,255,.14)" }}>
              {(stats ?? []).map((stat, i) => (
                <div key={i}>
                  <div style={{ fontFamily: "var(--display)", fontSize: 23, fontWeight: 800, letterSpacing: "-1px" }}>{stat.value}</div>
                  <div style={{ fontSize: "11.5px", color: "rgba(255,255,255,.6)", marginTop: 3 }}>{stat.label}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Section>
  );
}
