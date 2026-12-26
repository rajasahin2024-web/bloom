import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SiteChromeFrame, type SiteChromeData } from "./SiteChrome";
import type { SiteSection } from "./sections/types";

const chrome: SiteChromeData = {
  nav: {
    brand: { name: "Bloom", tagline: "IELTS", logo_url: "" },
    links: [{ label: "Courses", href: "/courses" }],
    mobile_links: [{ label: "Home", href: "/" }],
    cta: { signin_href: "/login", signup_href: "/signup", signup_label: "Start" },
  },
  footer: {
    columns: [],
    social: [],
    copyright: "© Bloom",
  },
  banner: { on: false, text: "Off announcement", cta_label: "More", href: "/courses" },
};

const chromeSections: SiteSection[] = [
  {
    id: "site_banner",
    label: "Announcement bar",
    type: "announcement_bar",
    enabled: false,
    animation: null,
    props: { text: "Off announcement", cta_label: "More", href: "/courses" },
  },
  {
    id: "site_nav",
    label: "Site navigation",
    type: "nav",
    enabled: true,
    animation: null,
    props: chrome.nav,
  },
  {
    id: "site_footer",
    label: "Site footer",
    type: "footer",
    enabled: true,
    animation: null,
    props: chrome.footer,
  },
];

describe("SiteChromeFrame editing", () => {
  beforeEach(() => {
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: vi.fn(() => ({
        matches: false,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    });
  });

  it("keeps a disabled announcement hidden for public visitors", () => {
    render(
      <MemoryRouter>
        <SiteChromeFrame chrome={chrome} chromeSections={chromeSections}>
          <div>Page</div>
        </SiteChromeFrame>
      </MemoryRouter>,
    );
    expect(screen.queryByText("Off announcement")).toBeNull();
  });

  it("shows disabled chrome while editing and emits edit targets", () => {
    const onEdit = vi.fn();
    render(
      <MemoryRouter>
        <SiteChromeFrame
          chrome={chrome}
          editing
          chromeSections={chromeSections}
          onEditSection={onEdit}
        >
          <div>Page</div>
        </SiteChromeFrame>
      </MemoryRouter>,
    );
    expect(screen.getByText("Off announcement")).toBeTruthy();
    fireEvent.click(screen.getByText("Edit — Site navigation"));
    expect(onEdit).toHaveBeenCalledWith("site_nav");
    fireEvent.click(screen.getByText("Edit — Site footer"));
    expect(onEdit).toHaveBeenCalledWith("site_footer");
    fireEvent.click(screen.getByText("Edit — Announcement bar"));
    expect(onEdit).toHaveBeenCalledWith("site_banner");
  });
});
