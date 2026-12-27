import { Head, Section } from "./shared";
import { Icon } from "./Icon";
import { ImageSlot } from "./ImageSlot";
import type { SectionAnimation } from "./types";

interface UniversityGridItem {
  name: string;
  logo_url: string;
  href: string;
  country?: string;
  flag?: string;
  city?: string;
  rank?: number | string;
  tuition?: string;
  intake?: string;
  course?: string;
  ielts?: string;
  perSkill?: string;
  toefl?: string;
  featured?: boolean;
  photo_slot?: string;
}

interface UniversityGridProps {
  eyebrow?: string;
  heading: string;
  lead?: string;
  limit?: number;
  cta?: { label: string; href: string; icon?: string };
  universities: UniversityGridItem[];
}

function PerSkillChip({ value }: { value?: string }) {
  const text = String(value ?? "").trim();
  if (!text || /^none/i.test(text)) return null;
  const isBand = /\d(\.\d)?/.test(text) && text.length <= 26;
  if (isBand) {
    return (
      <span className="bandchip alt">
        <span className="k">Per skill</span>
        <span className="b" style={{ fontSize: 11 }}>{text}</span>
      </span>
    );
  }
  return (
    <span className="bandchip alt" style={{ maxWidth: "100%" }}>
      <span className="k">Also required</span>
      <span
        className="b"
        style={{
          fontSize: 11,
          fontFamily: "var(--sans)",
          fontWeight: 700,
          whiteSpace: "normal",
          lineHeight: 1.35,
        }}
      >
        {text}
      </span>
    </span>
  );
}

export function UniversityGridSection({
  props,
  animation,
}: {
  props: UniversityGridProps;
  animation?: SectionAnimation | null;
}) {
  const { eyebrow, heading, lead, limit, cta, universities } = props;
  const marquee = animation?.type === "marquee-ltr";
  const duration = animation?.speed_s ? `${animation.speed_s}s` : "30s";

  if (marquee) {
    const loop = [...universities, ...universities];
    return (
      <Section variant="paper" id="universities">
        <Head eyebrow={eyebrow ?? "Where our students go"} heading={heading} lead={lead} mid />
        <div className="rv">
          <div
            className="uni-marquee"
            style={{ animationDuration: duration }}
          >
            {loop.map((u, i) => (
              <a
                key={i}
                className="uni"
                href={u.href || "#"}
                style={{ display: "flex", alignItems: "center", gap: 10 }}
              >
                {u.logo_url ? (
                  <img src={u.logo_url} alt={u.name} style={{ height: 28, width: 28, objectFit: "contain" }} />
                ) : (
                  <Icon name="graduation-cap" />
                )}
                <b>{u.name}</b>
              </a>
            ))}
          </div>
        </div>
      </Section>
    );
  }

  const featured = (universities ?? []).filter((u) => u.featured);
  const source = featured.length >= 3 ? featured : universities ?? [];
  const cards = source.slice(0, limit ?? 6);

  return (
    <Section variant="paper" id="universities">
      <Head eyebrow={eyebrow ?? "Where our students go"} heading={heading} lead={lead} mid />
      <div className="unidir rv">
        {cards.map((u, i) => (
          <article key={i} className="unic rv in">
            <div className="shot">
              <ImageSlot
                shape="rect"
                src={u.logo_url || undefined}
                alt={`${u.name} campus`}
                placeholder={`${u.name} campus`}
              />
              <div className="flagbar"><span className="f">{u.flag || "🎓"}</span>{u.country || "University"}</div>
              {u.rank ? <div className="rk">QS #{u.rank}</div> : null}
            </div>
            <div className="bd">
              <h4>{u.name}</h4>
              {u.course && <div className="crs">{u.course}</div>}
              <div className="bands" style={{ marginBottom: 0 }}>
                {u.ielts && (
                  <span className="bandchip">
                    <span className="k">IELTS</span>
                    <span className="b">{u.ielts}</span>
                  </span>
                )}
                <PerSkillChip value={u.perSkill} />
              </div>
            </div>
          </article>
        ))}
      </div>
      {cta?.label && (
        <div style={{ textAlign: "center", marginTop: 30 }}>
          <a className="btn btn-p" href={cta.href}>
            {cta.icon && <Icon name={cta.icon} />} {cta.label}
          </a>
        </div>
      )}
    </Section>
  );
}
