import { Head, IconSlot, Section } from "./shared";
import { Icon } from "./Icon";

interface PaperCtaLink {
  icon?: string;
  tone?: string;
  title: string;
  body: string;
  href: string;
}

interface PaperCtaProps {
  eyebrow?: string;
  heading: string;
  body: string;
  cta: { label: string; href: string };
  links?: PaperCtaLink[];
}

export function PaperCtaSection({ props }: { props: PaperCtaProps }) {
  const { eyebrow, heading, body, cta, links } = props;
  return (
    <Section variant="paper">
      <Head eyebrow={eyebrow ?? "Explore Bloom"} heading={heading} lead={body} mid />
      {(links ?? []).length > 0 ? (
        <div className="grid g3">
          {(links ?? []).map((link, i) => (
            <a key={i} className="feat rv" href={link.href} style={{ display: "block" }}>
              <IconSlot icon={link.icon ?? "arrow-right"} tone={link.tone ?? "leaf"} />
              <h3>{link.title}</h3>
              <p>{link.body}</p>
              <div style={{ marginTop: 14, fontSize: 13, fontWeight: 700, color: "var(--leaf-700)" }}>
                Open <Icon name="arrow-right" size={10} />
              </div>
            </a>
          ))}
        </div>
      ) : (
        cta?.label && (
          <div style={{ textAlign: "center", marginTop: 30 }} className="rv">
            <a className="btn btn-p" href={cta.href}>
              <Icon name="arrow-right" /> {cta.label}
            </a>
          </div>
        )
      )}
    </Section>
  );
}
