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
});

describe("CourseRailSection", () => {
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
