import { Inline, Section, WordReveal } from "./shared";
import { Icon } from "./Icon";

interface CtaStripProps {
  eyebrow?: string;
  heading: string;
  body: string;
  cta: { label: string; href: string; icon?: string };
  secondary_cta?: { label: string; href: string; icon?: string };
  flags?: string[];
  anchor_id?: string;
}

export function CtaStripSection({ props }: { props: CtaStripProps }) {
  const { eyebrow, heading, body, cta, secondary_cta, flags, anchor_id } = props;

  if ((flags ?? []).length > 0) {
    return (
      <Section id={anchor_id}>
        <div className="globe rv">
          {eyebrow && <div className="eb">{eyebrow}</div>}
          <h3><Inline text={heading} /></h3>
          {body && <p>{body}</p>}
          <div className="flags">
            {(flags ?? []).map((flag) => <span key={flag}>{flag}</span>)}
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 24 }}>
            {cta?.label && (
              <a className="btn btn-white" href={cta.href}>
                {cta.icon && <Icon name={cta.icon} />} {cta.label}
              </a>
            )}
            {secondary_cta?.label && (
              <a className="btn btn-line" href={secondary_cta.href}>
                {secondary_cta.icon && <Icon name={secondary_cta.icon} />} {secondary_cta.label}
              </a>
            )}
          </div>
        </div>
      </Section>
    );
  }

  return (
    <Section id={anchor_id}>
      <div className="band rv">
        <div className="eb" style={{ justifyContent: "center", color: "var(--leaf-300)" }}>
          {eyebrow ?? "Start here"}
        </div>
        <h2 className="mg-words" style={{ maxWidth: 640, margin: "0 auto" }}><WordReveal text={heading} /></h2>
        {body && (
          <p className="lead" style={{ margin: "18px auto 0", color: "rgba(255,255,255,.76)" }}>
            {body}
          </p>
        )}
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap", marginTop: 32 }}>
          <a className="btn btn-white btn-lg" href={cta.href}>
            <Icon name={cta.icon ?? "seedling"} /> {cta.label}
          </a>
        </div>
      </div>
    </Section>
  );
}
