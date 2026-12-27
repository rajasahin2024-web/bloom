import { Section } from "./shared";

interface StatsStripProps {
  items: { label: string; value: string; prefix?: string; suffix?: string }[];
  destinations_title?: string;
  destinations?: { name: string }[];
}

export function StatsStripSection({ props }: { props: StatsStripProps }) {
  const { items, destinations_title, destinations } = props;
  return (
    <Section variant="tight" padTop={0}>
      <div className="strip rv">
        {items.map((it, i) => (
          <div key={i}>
            <b>
              {it.prefix ?? ""}
              {it.value}
              {it.suffix ?? ""}
            </b>
            <span>{it.label}</span>
          </div>
        ))}
      </div>
      {destinations?.length ? (
        <div style={{ textAlign: "center", marginTop: 38 }} className="rv">
          <div
            style={{
              fontSize: "9.5px",
              letterSpacing: "2.2px",
              textTransform: "uppercase",
              color: "var(--ink-4)",
              fontWeight: 800,
              marginBottom: 18,
            }}
          >
            {destinations_title ?? "Our students go on to"}
          </div>
          <div
            style={{
              display: "flex",
              gap: 34,
              flexWrap: "wrap",
              justifyContent: "center",
              fontFamily: "var(--display)",
              fontSize: 15,
              fontWeight: 700,
              color: "var(--ink-4)",
            }}
          >
            {destinations.map((destination, index) => (
              <span key={index}>{destination.name}</span>
            ))}
          </div>
        </div>
      ) : null}
    </Section>
  );
}
