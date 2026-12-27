/**
 * Shared public-site chrome frame — navbar, optional announcement banner,
 * footer and prototype extras. SiteLayout uses it for admin previews; the
 * CMS-driven home page uses it directly so the home can boot from one API
 * response without a second chrome request.
 */
import { useEffect, useState, type ReactNode } from "react";
import { NavSection } from "./sections/NavSection";
import { FooterSection } from "./sections/FooterSection";
import { Icon } from "./sections/Icon";
import { SiteExtras } from "./SiteExtras";
import type { SiteSection } from "./sections/types";

export interface NavChrome {
  brand: { name: string; tagline: string; logo_url: string };
  links: { label: string; href: string }[];
  mobile_links?: { label: string; href: string }[];
  cta: { signin_href: string; signup_href: string; signup_label: string };
}

export interface FooterChrome {
  brand?: {
    name: string;
    tagline: string;
    logo_url: string;
    blurb?: string;
    blurb_title?: string;
  };
  columns: { heading: string; links: { label: string; href: string }[] }[];
  social: { icon: string; href: string }[];
  copyright: string;
  legal?: string;
  legal_links?: { label: string; href: string }[];
  utility_links?: { label: string; href: string }[];
}

export interface SiteChromeData {
  nav: NavChrome;
  footer: FooterChrome;
  banner?: { on: boolean; text: string; cta_label: string; href: string };
}

export function SiteChromeFrame({
  chrome,
  children,
  editing = false,
  chromeSections = [],
  onEditSection,
}: {
  chrome: SiteChromeData;
  children: ReactNode;
  editing?: boolean;
  chromeSections?: SiteSection[];
  onEditSection?: (id: string) => void;
}) {
  const [bannerOff, setBannerOff] = useState(false);
  const navProps = {
    brand: chrome.nav.brand,
    links: chrome.nav.links,
    mobile_links: chrome.nav.mobile_links ?? chrome.nav.links,
    cta: chrome.nav.cta,
  };
  const navSection = chromeSections.find((s) => s.type === "nav");
  const footerSection = chromeSections.find((s) => s.type === "footer");
  const bannerSection = chromeSections.find((s) => s.type === "announcement_bar");
  const publiclyOn = Boolean(chrome.banner?.on && !bannerOff);
  const banner = chrome.banner && (editing ? bannerSection !== undefined : publiclyOn)
    ? chrome.banner
    : null;

  function editable(section: SiteSection | undefined, node: ReactNode) {
    if (!editing || !section || !onEditSection) return node;
    return (
      <div className={`site-sec editable chrome-edit chrome-edit-${section.type}${section.enabled ? "" : " off"}`}>
        <button
          type="button"
          className="site-sec-edit"
          onClick={() => onEditSection(section.id)}
        >
          Edit — {section.label}
        </button>
        {node}
      </div>
    );
  }

  return (
    <div className={`site-root${publiclyOn || (editing && banner) ? " has-banner" : ""}`}>
      {banner && editable(
        bannerSection,
        <SiteBanner banner={banner} onDismiss={() => setBannerOff(true)} />,
      )}
      {(!navSection || navSection.enabled || editing) &&
        editable(navSection, <NavSection props={navProps} />)}
      <main className="site-main">{children}</main>
      {(!footerSection || footerSection.enabled || editing) &&
        editable(footerSection, <FooterSection props={chrome.footer} />)}
      <SiteExtras />
    </div>
  );
}

/* Announcement banner fixed above the nav — port of the prototype's
   bloom-site-cms.js injector. Publishes its measured height as --banner-h so
   the .has-banner rules offset the nav/page exactly like the prototype. */
function SiteBanner({
  banner,
  onDismiss,
}: {
  banner: { text: string; cta_label: string; href: string };
  onDismiss: () => void;
}) {
  useEffect(() => {
    const el = document.getElementById("cmsBanner");
    const sync = () =>
      document.documentElement.style.setProperty(
        "--banner-h",
        `${el?.offsetHeight ?? 0}px`,
      );
    sync();
    window.addEventListener("resize", sync);
    document.fonts?.ready.then(sync);
    return () => {
      window.removeEventListener("resize", sync);
      document.documentElement.style.setProperty("--banner-h", "0px");
    };
  }, [banner.text, banner.cta_label, banner.href]);

  return (
    <div id="cmsBanner">
      <Icon name="bullhorn" />
      <span>{banner.text}</span>
      <a className="cta" href={banner.href || "#"}>
        {banner.cta_label}
      </a>
      <button className="x" aria-label="Dismiss" onClick={onDismiss}>
        &times;
      </button>
    </div>
  );
}
