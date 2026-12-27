import { Cap, Head, Section } from "./shared";
import { Icon } from "./Icon";
import { ImageSlot } from "./ImageSlot";

interface LifeProps {
  eyebrow?: string;
  heading: string;
  lead?: string;
  mid?: boolean;
  variant?: string;
  cta?: { label: string; href: string; icon?: string };
  gallery: { media_url: string; caption: string; slot?: string }[];
}

export function LifeSection({ props }: { props: LifeProps }) {
  const {
    eyebrow = "Inside Bloom",
    heading,
    lead,
    mid = true,
    variant = "paper",
    cta,
    gallery,
  } = props;
  return (
    <Section variant={variant === "dark" ? "dark" : "paper"} id="life">
      <Head eyebrow={eyebrow} heading={heading} lead={lead} mid={mid} />
      <div className="pband rv">
        {gallery.map((g, i) => {
          const [title, ...rest] = g.caption.split(" — ");
          const sub = rest.join(" — ");
          return (
            <div key={g.slot ?? i} className="ph">
              <ImageSlot
                shape="rect"
                src={g.media_url || undefined}
                alt={g.caption}
                placeholder={g.caption}
              />
              <Cap>
                {title}
                {sub && <small>{sub}</small>}
              </Cap>
            </div>
          );
        })}
      </div>
      {cta?.label && (
        <div style={{ textAlign: "center", marginTop: 26 }}>
          <a className="btn btn-ghost" href={cta.href}>
            {cta.icon && <Icon name={cta.icon} />} {cta.label}
          </a>
        </div>
      )}
    </Section>
  );
}
