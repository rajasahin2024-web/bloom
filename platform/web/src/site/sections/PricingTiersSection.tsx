import { Head, Inline, Section } from "./shared";
import { Icon } from "./Icon";

interface PricingTier {
  name: string;
  price: string;
  period: string;
  description?: string;
  icon?: string;
  tone?: "sky" | "leaf" | "amber";
  features: string[];
  cta_label: string;
  cta_href: string;
  highlighted: boolean;
  ribbon?: string;
}

interface PricingTiersProps {
  eyebrow?: string;
  heading: string;
  lead?: string;
  note?: string;
  tiers: PricingTier[];
}

const ICON_STYLE: Record<string, { background: string; color: string }> = {
  sky: { background: "var(--sky-soft)", color: "#1f6e9e" },
  leaf: { background: "var(--leaf-100)", color: "var(--leaf-700)" },
  amber: { background: "var(--amber-soft)", color: "#a86e14" },
};

export function PricingTiersSection({ props }: { props: PricingTiersProps }) {
  const { eyebrow, heading, lead, note, tiers } = props;
  return (
    <Section id="pricing">
      <Head eyebrow={eyebrow ?? "Courses"} heading={heading} lead={lead} mid />
      <div className="plans">
        {tiers.map((t, i) => {
          const iconStyle = ICON_STYLE[t.tone ?? (t.highlighted ? "leaf" : "sky")] ?? ICON_STYLE.sky;
          return (
            <div key={i} className={`plan rv${t.highlighted ? " pop" : ""}`}>
              {t.highlighted && <span className="rib">{t.ribbon ?? "Most popular"}</span>}
              <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 10,
                    background: iconStyle.background,
                    color: iconStyle.color,
                    display: "grid",
                    placeItems: "center",
                  }}
                >
                  <Icon name={t.icon ?? (t.highlighted ? "star" : "seedling")} size={14} />
                </div>
                <h3><Inline text={t.name} /></h3>
              </div>
              <div className="pr">
                <b>{t.price}</b>
                <span>{t.period?.startsWith("/") ? ` ${t.period}` : `/ ${t.period}`}</span>
              </div>
              {t.description && (
                <div style={{ fontSize: 13, color: "var(--ink-3)" }}>{t.description}</div>
              )}
              <ul>
                {t.features.map((f, j) => (
                  <li key={j} className={f.startsWith("—") ? "no" : ""}>
                    <Icon name={f.startsWith("—") ? "xmark" : "check"} />
                    {f.replace(/^—\s*/, "")}
                  </li>
                ))}
              </ul>
              <a className={`btn ${t.highlighted ? "btn-p" : "btn-ghost"}`} style={{ justifyContent: "center" }} href={t.cta_href}>
                {t.cta_label}
              </a>
            </div>
          );
        })}
      </div>
      {note && (
        <div style={{ textAlign: "center", marginTop: 26, fontSize: 13, color: "var(--ink-4)" }} className="rv">
          {note}
        </div>
      )}
    </Section>
  );
}
