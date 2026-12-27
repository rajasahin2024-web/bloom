import { act, fireEvent, render } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { JourneySection } from "./sections/HomeInteractiveSections";
import { initSiteRuntime } from "./siteRuntime";

type ObserverCallback = (
  entries: IntersectionObserverEntry[],
  observer: IntersectionObserver,
) => void;

class MockIntersectionObserver {
  static instances: MockIntersectionObserver[] = [];

  readonly callback: ObserverCallback;
  readonly observed = new Set<Element>();

  constructor(callback: ObserverCallback) {
    this.callback = callback;
    MockIntersectionObserver.instances.push(this);
  }

  observe(element: Element): void {
    this.observed.add(element);
  }

  unobserve(element: Element): void {
    this.observed.delete(element);
  }

  disconnect(): void {
    this.observed.clear();
  }

  intersect(element: Element): void {
    this.callback(
      [{ isIntersecting: true, target: element } as IntersectionObserverEntry],
      this as unknown as IntersectionObserver,
    );
  }
}

function domRect(top: number, height: number): DOMRect {
  return {
    x: 0,
    y: top,
    top,
    bottom: top + height,
    left: 0,
    right: 240,
    width: 240,
    height,
    toJSON: () => ({}),
  } as DOMRect;
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  MockIntersectionObserver.instances = [];
});

describe("siteRuntime scroll reveal", () => {
  it("keeps the revealed state when React re-renders a journey card class", () => {
    vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      onchange: null,
      dispatchEvent: vi.fn(),
    }));
    let sectionTop = 1000;
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(
      function rect(this: HTMLElement) {
        return this.classList.contains("jr") ? domRect(sectionTop, 699) : domRect(sectionTop + 120, 240);
      },
    );

    const { container } = render(
      <div className="site-root">
        <JourneySection />
      </div>,
    );
    act(() => initSiteRuntime());

    const observer = MockIntersectionObserver.instances[0];
    const secondCard = container.querySelectorAll<HTMLElement>(".jr-st")[1];
    expect(observer).toBeTruthy();
    expect(secondCard.className).toBe("jr-st rv");

    act(() => observer.intersect(secondCard));
    expect(secondCard.classList.contains("in")).toBe(true);
    expect(secondCard.getAttribute("data-rv-in")).toBe("true");

    sectionTop = 300;
    act(() => {
      fireEvent.scroll(window);
    });

    expect(secondCard.className).toBe("jr-st rv lit");
    expect(secondCard.classList.contains("in")).toBe(false);
    expect(secondCard.getAttribute("data-rv-in")).toBe("true");

    const css = readFileSync(resolve(process.cwd(), "src/styles/site.css"), "utf8");
    expect(css).toContain('.rv[data-rv-in="true"]{opacity:1;transform:none}');
    expect(css).toContain('.rv:not(.in):not([data-rv-in="true"]) .mg-w');
  });
});
