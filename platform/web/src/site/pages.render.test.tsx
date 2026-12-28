/**
 * TEC-136 — render the real /ielts and /platform seed files through the
 * section registry and assert the prototype blocks are all produced.
 * Catches prop-shape drift between seeds and components.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, render } from "@testing-library/react";
import { createElement } from "react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { SECTION_REGISTRY } from "./sections/registry";
import type { SiteSection } from "./sections/types";

const SEED_DIR = resolve(__dirname, "../../../api/app/seed");
const homeSeed = JSON.parse(readFileSync(resolve(SEED_DIR, "home_sections.json"), "utf-8"));
const ieltsSeed = JSON.parse(readFileSync(resolve(SEED_DIR, "ielts_sections.json"), "utf-8"));
const platformSeed = JSON.parse(
  readFileSync(resolve(SEED_DIR, "platform_sections.json"), "utf-8"),
);

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

function page(seed: { sections: SiteSection[] }) {
  const { container } = render(
    <>
      {seed.sections.map((s) => {
        const C = SECTION_REGISTRY[s.type];
        if (!C) throw new Error(`no component for ${s.type}`);
        return createElement(C, { key: s.id, props: s.props, animation: s.animation });
      })}
    </>,
  );
  return { container, text: container.textContent ?? "" };
}


describe("/home seed render", () => {
  it("renders the editable interactive sections with their seeded content", () => {
    const { container, text } = page(homeSeed);
    expect(container.querySelector("header.hx")).toBeTruthy();
    expect(container.querySelectorAll(".jr-track .jr-st")).toHaveLength(4);
    expect(container.querySelectorAll(".tst-stage .tst-c").length).toBeGreaterThan(0);
    expect(container.querySelectorAll(".crl-track .crl-c").length).toBeGreaterThan(1);
    expect(text).toContain("From your first class to your");
    expect(text).toContain("boarding gate");
    expect(text).toContain("IELTS Academic");
  });
});

describe("/ielts seed render", () => {
  it("animated hero visual content is seeded and data-driven", () => {
    vi.useFakeTimers();
    const custom = JSON.parse(JSON.stringify(ieltsSeed)) as typeof ieltsSeed;
    const hero = custom.sections.find((s: SiteSection) => s.id === "sec_animated_hero");
    expect(hero).toBeTruthy();
    hero!.props.exam_stage.exams[0].name = "IELTS Custom";
    hero!.props.exam_stage.exams[0].skills[0].score = "9.9";
    hero!.props.exam_stage.timer_label = "Custom timer label";
    hero!.props.exam_stage.answer_sheet_label = "Custom answers";
    hero!.props.exam_stage.cefr_label = "Custom CEFR";

    const heroSeed = custom.sections.find((s: SiteSection) => s.id === "sec_animated_hero");
    const C = SECTION_REGISTRY[heroSeed!.type];
    const { container } = render(
      createElement(C, { props: heroSeed!.props, animation: heroSeed!.animation }),
    );
    for (let i = 0; i < 6; i += 1) {
      act(() => {
        vi.advanceTimersByTime(100);
      });
    }
    const text = container.textContent ?? "";
    expect(container.querySelectorAll(".ex-tabs span")).toHaveLength(5);
    expect(container.querySelector(".ex-tabs span")?.textContent).toBe("IELTS Custom");
    expect(container.querySelector(".ex-sk span")?.textContent).toBe("Listening");
    expect(text).toContain("9.9");
    expect(text).toContain("Custom timer label");
    expect(text).toContain("Custom answers");
    expect(text).toContain("Custom CEFR");
    expect(container.querySelector(".ex-cefr .gx-t")?.textContent).toContain("C1 · Advanced");
  });

  it("keeps exam rotation and countdown running while the answer sheet re-renders", () => {
    vi.useFakeTimers();
    vi.spyOn(Math, "random").mockReturnValue(0.5);
    const heroSeed = ieltsSeed.sections.find((s: SiteSection) => s.id === "sec_animated_hero");
    expect(heroSeed).toBeTruthy();
    const C = SECTION_REGISTRY[heroSeed!.type];
    const { container } = render(
      createElement(C, { props: heroSeed!.props, animation: heroSeed!.animation }),
    );

    for (let i = 0; i < 40; i += 1) {
      act(() => {
        vi.advanceTimersByTime(100);
      });
    }

    expect(container.querySelector(".ex-tabs span.on")?.textContent).toBe("TOEFL");
    expect(container.querySelector(".ex-timer .gx-big")?.textContent).toBe("59:32");
    expect(container.querySelector(".ex-sheet .gx-pill")?.textContent).toBe("5/8");
  });

  it("exam-format data table", () => {
    const { container, text } = page(ieltsSeed);
    expect(container.querySelectorAll("table.tbl tbody tr").length).toBeGreaterThanOrEqual(4);
    expect(text).toContain("Know the test before you sit it.");
    expect(text).toContain("Two conversations and two monologues");
    expect(container.querySelector("section#ielts")).not.toBeNull();
  });

  it("nine-band scale table", () => {
    const { container, text } = page(ieltsSeed);
    expect(container.querySelectorAll(".bandscale .brow")).toHaveLength(8);
    expect(text).toContain("Expert user");
    expect(text).toContain("Rounding:");
  });

  it("four skillcards with rows and tips", () => {
    const { container, text } = page(ieltsSeed);
    expect(container.querySelectorAll(".skillcard")).toHaveLength(4);
    expect(container.querySelectorAll(".skillcard .tips")).toHaveLength(4);
    expect(text).toContain("Where it is won");
  });

  it("academic/general checklist + conversion side table", () => {
    const { container, text } = page(ieltsSeed);
    expect(container.querySelectorAll(".checklist li").length).toBeGreaterThanOrEqual(3);
    expect(text).toContain("Score conversions");
    expect(text).toContain("Duolingo");
  });

  it("five-stage steps", () => {
    const { container, text } = page(ieltsSeed);
    expect(container.querySelectorAll(".steps .step")).toHaveLength(5);
    expect(text).toContain("Placement test");
    expect(text).toContain("Measured, then adjusted");
  });

  it("feedback correction card with band bars", () => {
    const { container, text } = page(ieltsSeed);
    expect(container.querySelectorAll(".prow")).toHaveLength(4);
    expect(text).toContain("People are becoming increasingly dependent");
  });

  it("CTA band with both buttons and prototype contact details", () => {
    const { container, text } = page(ieltsSeed);
    expect(container.querySelector(".band a.btn-white")?.textContent).toContain(
      "Take the free placement test",
    );
    expect(text).toContain("+91 240 471 8226");
    expect(text).toContain("Chhatrapati Sambhajinagar");
    expect(container.querySelectorAll(".contact-meta-icon")).toHaveLength(3);
    expect(container.querySelector(".band a.btn-line")?.textContent).toContain(
      "Sign in to my account",
    );
  });
});

describe("/platform seed render", () => {
  it("dark feature grid with six cards + CTA", () => {
    const { container, text } = page(platformSeed);
    expect(container.querySelector(".sec.dark")).toBeTruthy();
    expect(container.querySelectorAll(".feat")).toHaveLength(6);
    expect(text).toContain("Writing Lab");
    expect(text).toContain("Try the platform free");
  });

  it("portal tour with five tabs and chrome url", () => {
    const { container, text } = page(platformSeed);
    expect(container.querySelectorAll(".tpick")).toHaveLength(5);
    expect(container.querySelector(".shot .url")?.textContent).toBe(
      "bloomielts.com/portal/dashboard",
    );
    expect(text).toContain("Open the live portal");
  });

  it("CTA band", () => {
    const { container } = page(platformSeed);
    expect(container.querySelector(".band a.btn-white")).toBeTruthy();
  });
});
