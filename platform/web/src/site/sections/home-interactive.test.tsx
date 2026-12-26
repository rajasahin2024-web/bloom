import { act, render } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import {
  CourseRailSection,
  HomeHeroSection,
  JourneySection,
  TestimonialScrollSection,
} from "./HomeInteractiveSections";
import { prototypeContent } from "../prototypeContent";

beforeAll(() => {
  Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
    configurable: true,
    value: vi.fn(() => null),
  });
});

afterEach(() => {
  vi.useRealTimers();
});

describe("HomeHeroSection", () => {
  it("renders the prototype hero shell, live class, boarding pass and marquee", () => {
    const { container } = render(<HomeHeroSection />);

    expect(container.querySelector("header.hx")).toBeTruthy();
    expect(container.querySelector("canvas")).toBeTruthy();
    expect(container.querySelector(".hx-routes #hxR0")).toBeTruthy();
    expect(container.querySelector(".hx-rot span.on")?.textContent).toBe("boarding gate.");
    expect(container.querySelectorAll(".hx-stats > div")).toHaveLength(4);
    expect(container.querySelector(".hx-live .tm")?.textContent).toBe("42:13");
    expect(container.querySelectorAll(".hx-grid .hx-tile")).toHaveLength(5);
    expect(container.querySelector(".hx-chat .hx-msg")?.textContent).toContain("whereas");
    expect(container.querySelector(".hx-ticket #tkTo")?.textContent).toBe("MAN");
    expect(container.querySelector(".hx-ticket #tkBand")?.textContent).toBe("7.5");
    expect(container.querySelector("#hxCue")?.textContent).toContain("Describe a teacher");
    expect(container.querySelectorAll(".hx-marq .tr > span")).toHaveLength(20);
  });



  it("renders CMS-controlled hero copy, media and rotating content", () => {
    const { container } = render(
      <HomeHeroSection
        liveBadgeText="Custom live badge"
        headingStart="Edited journey to"
        lead="Edited hero lead."
        placementLabel="Edited placement"
        packageLabel="Edited package"
        teacherName="Edited Teacher"
        teacherPhotoUrl="/edited-teacher.webp"
        brandLogoUrl="/edited-mark.webp"
        liveClassTitle="Edited class · 9 students"
        liveTagText="ON AIR"
        passengerLabel="Edited passenger"
        ticketBandLabel="Edited band"
        seatLabel="Edited seat"
        programmeLabel="Edited programme"
        rotatingPhrases={["first phrase.", "second phrase."]}
        tickets={[{ code: "EDT", city: "Edited City", course: "Edited Course", band: "9.0", seat: "1Z" }]}
        cueCards={["Edited cue card."]}
        bandValues={[8.5]}
        joiners={[{ name: "Edited Joiner", place: "Edited Place", action: "edited action" }]}
        joinerAvatars={[{ label: "EJ", color: "#123456" }]}
        heroStats={[{ to: 12, decimals: 0, prefix: "", suffix: "+", label: "edited stat" }]}
        marqueeDestinations={[{ city: "Edited City", code: "EDT", requirement: "IELTS 9.0" }]}
      />,
    );

    expect(container.textContent).toContain("Custom live badge");
    expect(container.textContent).toContain("Edited journey to");
    expect(container.textContent).toContain("Edited hero lead.");
    expect(container.textContent).toContain("Edited placement");
    expect(container.textContent).toContain("Edited package");
    expect(container.textContent).toContain("Edited Teacher");
    expect(container.textContent).toContain("Edited class · 9 students");
    expect(container.textContent).toContain("ON AIR");
    expect(container.textContent).toContain("Edited passenger");
    expect(container.textContent).toContain("Edited band");
    expect(container.textContent).toContain("Edited seat");
    expect(container.textContent).toContain("Edited programme");
    expect(container.textContent).toContain("Edited Course");
    expect(container.textContent).toContain("Edited cue card.");
    expect(container.textContent).toContain("Edited Joiner · Edited Place");
    expect(container.textContent).toContain("edited action");
    expect(container.querySelector(".hx-live img")?.getAttribute("src")).toBe("/edited-teacher.webp");
    expect(container.querySelector(".hx-ticket .air img")?.getAttribute("src")).toBe("/edited-mark.webp");
    expect(container.querySelector(".hx-rot span.on")?.textContent).toBe("first phrase.");
    expect(container.textContent).toContain("edited stat");
    expect(container.textContent).toContain("Edited City");
  });

  it("rotates the headline with a cleaned-up React interval", () => {
    vi.useFakeTimers();
    const { container, unmount } = render(<HomeHeroSection />);

    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(container.querySelector(".hx-rot span.on")?.textContent).toBe("Band 7.5.");

    unmount();
    act(() => {
      vi.advanceTimersByTime(6000);
    });
  });
});

describe("JourneySection", () => {
  it("renders four exact journey stages with a progress-driven plane line", () => {
    const { container } = render(<JourneySection />);

    expect(container.querySelectorAll(".jr-track .jr-st")).toHaveLength(4);
    expect(container.querySelector(".jr-line .pln .fa-plane")).toBeTruthy();
    expect(container.querySelector(".jr-line")?.getAttribute("style")).toContain("--p");
    expect(container.textContent).toContain("Placement test");
    expect(container.textContent).toContain("Boarding gate");
    expect(container.textContent).toContain("IXU → MAN · MSc · Sept intake");
  });

  it("renders CMS-controlled journey copy and steps", () => {
    const { container } = render(
      <JourneySection
        eyebrow="Edited eyebrow"
        headingStart="Edited start"
        headingEmphasis="edited emphasis"
        headingEnd="!"
        lead="Edited journey lead."
        steps={[{ icon: "fa-star", title: "Edited step", body: "Edited body", miniIcon: "fa-check", mini: "Edited metric" }]}
      />,
    );

    expect(container.textContent).toContain("Edited eyebrow");
    expect(container.textContent).toContain("Edited start");
    expect(container.textContent).toContain("edited emphasis");
    expect(container.textContent).toContain("Edited journey lead.");
    expect(container.textContent).toContain("Edited step");
    expect(container.textContent).toContain("Edited metric");
  });
});

describe("TestimonialScrollSection", () => {
  it("renders published testimonials as pinned cards with meter, ladder and dots", () => {
    const { container } = render(<TestimonialScrollSection />);
    const publishedCount = prototypeContent.testimonials.filter((item) => item.status === "published").length;

    expect(container.querySelector("section.tst")).toBeTruthy();
    expect(container.querySelectorAll(".tst-stage .tst-c")).toHaveLength(publishedCount);
    expect(container.querySelector(".tst-band")?.textContent).toBe("6.0");
    expect(container.querySelector(".tst-meter .fr")?.textContent).toContain("from 6.0 → 7.5 · Priya");
    expect(container.querySelectorAll(".tst-ladder i")).toHaveLength(11);
    expect(container.querySelectorAll(".tst-dots i")).toHaveLength(publishedCount);
    expect(container.querySelector(".tst-c .jp b")?.textContent).toBe("7.5");
    expect(container.textContent).toContain("Verified test result");
  });

  it("renders CMS-controlled testimonial copy and filters drafts", () => {
    const { container } = render(
      <TestimonialScrollSection
        eyebrow="Edited stories"
        headingStart="Edited start"
        headingEmphasis="edited emphasis"
        headingEnd="!"
        lead="Edited stories lead."
        bandLabel="Edited band"
        progressPrefix="starting at"
        verifiedLabel="Edited verification"
        testimonials={[
          {
            id: "custom",
            name: "Edited Student",
            from: "Edited City",
            outcome: "Edited outcome",
            start: 5.5,
            end: 8,
            status: "published",
            featured: true,
            quote: "Edited quote words",
          },
          {
            id: "draft",
            name: "Draft Student",
            from: "Draft City",
            outcome: "Draft outcome",
            start: 5,
            end: 6,
            status: "draft",
            featured: false,
            quote: "Draft quote",
          },
        ]}
      />,
    );

    expect(container.textContent).toContain("Edited stories");
    expect(container.textContent).toContain("Edited stories lead.");
    expect(container.textContent).toContain("Edited band");
    expect(container.textContent).toContain("starting at 5.5");
    expect(container.textContent).toContain("Edited verification");
    expect(container.textContent).toContain("Edited outcome");
    expect(container.textContent).toContain("Edited quote words");
    expect(container.textContent).toContain("Edited Student");
    expect(container.textContent).toContain("Edited City");
    expect(container.textContent).not.toContain("Draft Student");
  });
});

describe("CourseRailSection", () => {
  it("renders CMS-controlled course copy, links and end card", () => {
    const { container } = render(
      <CourseRailSection
        eyebrow="Edited courses"
        headingStart="Edited start"
        headingEmphasis="edited emphasis"
        headingEnd="!"
        cardCtaLabel="Open edited course"
        levelPrefix="Level"
        weeksSuffix="week programme"
        courseHref="/fallback-course"
        packageHref="/edited-package"
        endTitle="Edited end title"
        endBody="Edited end body."
        endBadges={["Edited badge"]}
        endCtaLabel="Edited end CTA"
        courses={[
          {
            id: "custom",
            name: "Edited IELTS",
            tier: "Edited tier",
            level: "C2",
            weeks: 10,
            price: "edited price",
            status: "published",
            blurb: "Edited course blurb.",
            href: "/edited-course",
          },
        ]}
      />,
    );

    const card = container.querySelector(".crl-track .crl-c");
    expect(container.textContent).toContain("Edited courses");
    expect(container.textContent).toContain("Edited IELTS");
    expect(container.textContent).toContain("Edited course blurb.");
    expect(container.textContent).toContain("Level C2");
    expect(container.textContent).toContain("10 week programme");
    expect(container.textContent).toContain("Open edited course");
    expect(card?.getAttribute("href")).toBe("/edited-course");
    expect(container.textContent).toContain("Edited end title");
    expect(container.textContent).toContain("Edited end body.");
    expect(container.textContent).toContain("Edited badge");
    expect(container.textContent).toContain("Edited end CTA");
    expect(container.querySelector(".crl-c.end")?.getAttribute("href")).toBe("/edited-package");
  });

  it("renders published courses plus the package-builder end card", () => {
    const { container } = render(<CourseRailSection />);
    const publishedCount = prototypeContent.courses.filter((item) => item.status === "published").length;
    const cards = container.querySelectorAll(".crl-track .crl-c");

    expect(cards).toHaveLength(publishedCount + 1);
    expect(container.querySelector("#crlN")?.textContent).toBe("01");
    expect(cards[0].textContent).toContain("IELTS Academic");
    expect(cards[0].textContent).toContain("CEFR B1–C1");
    expect(cards[publishedCount].textContent).toContain("Build your own package");
    expect(cards[publishedCount].getAttribute("href")).toBe("/packages");
  });
});
