import type { CSSProperties } from "react";
import { Head, Inline, Section } from "./shared";
import { fmtDate } from "../format";
import { Icon } from "./Icon";

interface FeatureItem {
  icon?: string;
  title: string;
  /** Small sub-line under the title (skillcard header, /ielts). */
  sub?: string;
  body: string;
  kind?: string;
  date?: string;
  /** Header background for skillcard mode (gradient string). */
  color?: string;
  /** Label/value rows inside a skillcard body. */
  rows?: { label?: string; value?: string }[];
  /** "Where it is won" tip box inside a skillcard body. */
  tip?: string;
  /** Editable label above the tip box. */
  tip_label?: string;
}

interface FeatureGridProps {
  eyebrow?: string;
  heading: string;
  lead?: string;
  mid?: boolean;
  // "dark" (default, home/platform) keeps the dark feature band; "paper"
  // renders the light .feat cards with .ic-leaf icons (careers/blog).
  variant?: "paper" | "dark" | "tight";
  columns?: number;
  cta?: { label: string; href: string; icon?: string };
  pad_top?: number;
  pad_bottom?: number;
  head_mb?: number;
  features: FeatureItem[];
}

function FeatureFx({ index }: { index: number }) {
  if (index === 0) {
    return (
      <div className="fx" aria-hidden="true">
        <div className="fx-files">
          {["headphones", "book-open", "video", "file-pdf"].map((icon) => (
            <div key={icon}>
              <Icon name={icon} />
              <span />
              <span />
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (index === 1) {
    return (
      <div className="fx" aria-hidden="true">
        <div className="fx-write">
          <div style={{ width: "92%" }} />
          <div className="e" style={{ width: "100%" }} />
          <div style={{ width: "84%" }} />
          <div className="e e2" style={{ width: "96%" }} />
          <div style={{ width: "58%" }} />
        </div>
        <div className="fx-bd">7.0</div>
      </div>
    );
  }
  if (index === 2) {
    return (
      <div className="fx" aria-hidden="true">
        <div className="fx-wave">
          {Array.from({ length: 26 }, (_, i) => (
            <i
              key={i}
              style={{ "--d": i, "--h": `${18 + Math.abs(Math.sin(i * 0.7)) * 50}px` } as CSSProperties}
            />
          ))}
        </div>
      </div>
    );
  }
  if (index === 3) {
    return (
      <div className="fx" aria-hidden="true">
        <div className="fx-flip">
          <div className="in">
            <div className="fc">
              <div>
                <small>Band 7 · verb</small>
                <b>mitigate</b>
              </div>
            </div>
            <div className="fc bk">to make something less severe — “mitigate the effects of congestion”</div>
          </div>
        </div>
      </div>
    );
  }
  if (index === 4) {
    return (
      <div className="fx" aria-hidden="true">
        <div className="fx-gram">
          <span className="sw"><span>The</span><span>Ø</span></span> children in rural areas{" "}
          <span className="sw"><span>needs</span><span>need</span></span> better schools.
        </div>
      </div>
    );
  }
  if (index === 5) {
    return (
      <div className="fx" aria-hidden="true">
        <div className="fx-chat">
          <div className="u">Why is my Task 2 stuck at 6.5?</div>
          <div className="ty"><i /><i /><i /></div>
          <div className="b">Your position drifts in paragraph two. Restate it in the topic sentence.</div>
        </div>
      </div>
    );
  }
  return null;
}

/* Items with `kind`/`date` render as news cards (blog "News & updates"
   `.card`s with a sky tag + mono date); items with `rows`/`tip`/`color`/`sub`
   render as `/ielts` `.skillcard`s; everything else is a `.feat` icon card. */
export function FeatureGridSection({ props }: { props: FeatureGridProps }) {
  const { eyebrow, heading, lead, mid, columns, cta, features } = props;
  const skills = (features ?? []).some((f) => f.rows || f.tip || f.color || f.sub);
  const dark = skills ? false : !props.variant || props.variant === "dark";
  const isNews = (features ?? []).some((f) => f.kind || f.date);

  if (skills) {
    return (
      <Section variant={props.variant} padTop={props.pad_top} padBottom={props.pad_bottom}>
        <Head eyebrow={eyebrow} heading={heading} lead={lead} mid={mid} marginBottom={props.head_mb} />
        <div className={`grid g${columns || 4}`}>
          {(features ?? []).map((f, i) => (
            <div key={i} className="skillcard rv">
              <div className="hd" style={{ background: f.color }}>
                <div className="ic">
                  <Icon name={f.icon ?? "check"} />
                </div>
                <div>
                  <b>{f.title}</b>
                  <span>{f.sub}</span>
                </div>
              </div>
              <div className="bd">
                {(f.rows ?? []).map((r, j) => (
                  <div key={j} className="row">
                    <span>{r.label}</span>
                    <b>{r.value}</b>
                  </div>
                ))}
                {f.tip && (
                  <div className="tips">
                    <b>{f.tip_label ?? "Where it is won"}</b>
                    {f.tip}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </Section>
    );
  }

  return (
    <Section
      variant={dark ? "dark" : props.variant}
      id={dark ? "features" : undefined}
      padTop={props.pad_top}
      padBottom={props.pad_bottom}
    >
      <Head eyebrow={eyebrow} heading={heading} lead={lead} mid={mid} />
      <div
        className={`grid g${columns || 3}`}
        style={isNews ? { maxWidth: 900, margin: "0 auto" } : undefined}
      >
        {(features ?? []).map((f, i) =>
          f.kind || f.date ? (
            <div key={i} className="card rv" style={{ padding: 22 }}>
              <div
                style={{
                  display: "flex",
                  gap: 9,
                  alignItems: "center",
                  marginBottom: 11,
                }}
              >
                {f.kind && <span className="tag sky">{f.kind}</span>}
                {f.date && (
                  <span
                    style={{
                      fontFamily: "var(--mono)",
                      fontSize: 11,
                      color: "var(--ink-4)",
                      marginLeft: "auto",
                    }}
                  >
                    {fmtDate(f.date)}
                  </span>
                )}
              </div>
              <h3 style={{ fontSize: 17, lineHeight: 1.3, marginBottom: 9 }}><Inline text={f.title} /></h3>
              <p style={{ fontSize: "13.5px", color: "var(--ink-3)", lineHeight: 1.65 }}>{f.body}</p>
            </div>
          ) : dark ? (
            <div
              key={i}
              className="feat rv"
              style={{
                background: "rgba(255,255,255,.06)",
                borderColor: "rgba(255,255,255,.14)",
                color: "#fff",
              }}
            >
              <FeatureFx index={i} />
              <div
                className="ic"
                style={{ background: "rgba(255,255,255,.14)", color: "var(--leaf-300)" }}
              >
                <Icon name={f.icon ?? "bullseye"} />
              </div>
              <h3><Inline text={f.title} /></h3>
              <p style={{ color: "rgba(255,255,255,.7)" }}>{f.body}</p>
            </div>
          ) : (
            <div key={i} className="feat rv">
              <div className="ic ic-leaf">
                <Icon name={f.icon ?? "bullseye"} />
              </div>
              <h3><Inline text={f.title} /></h3>
              <p>{f.body}</p>
            </div>
          ),
        )}
      </div>
      {cta?.label && (
        <div style={{ textAlign: "center", marginTop: 44 }} className="rv">
          <a className={`btn ${dark ? "btn-white" : "btn-p"} btn-lg`} href={cta.href || "#"}>
            {cta.icon && <Icon name={cta.icon} />} {cta.label}
          </a>
        </div>
      )}
    </Section>
  );
}
