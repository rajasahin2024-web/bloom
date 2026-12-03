import "@testing-library/jest-dom/vitest";
import { describe, expect, it, beforeEach, afterEach, vi } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import {
  CourseCatalogueSection,
  CourseFinderSection,
  PackageBuilderSection,
  PackageServicesSection,
  PackageTeaserSection,
  ResultsExperienceSection,
  WeekPlanSection,
} from "./InteractiveMarketingSections";

describe("interactive course marketing widgets", () => {
  it("recommends a course, plan and timeline after three finder answers", async () => {
    render(<CourseFinderSection props={{}} />);

    expect(screen.getByText("0/3")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /university study/i }));
    fireEvent.click(screen.getByRole("button", { name: /under 2 months/i }));
    fireEvent.click(screen.getByRole("button", { name: /comfortable · b1–b2/i }));

    await waitFor(() => expect(screen.getByText("IELTS Academic")).toBeInTheDocument(), { timeout: 1600 });
    expect(screen.getByText(/on the Premium plan/i)).toBeInTheDocument();
    expect(screen.getByText("~10 wks")).toBeInTheDocument();
    expect(screen.getByText(/Free placement test/i)).toHaveAttribute("href", "/login?mode=signup&plan=PREMIUM");
  });

  it("dims non-matching catalogue cards when a goal filter is selected", () => {
    const { container } = render(<CourseCatalogueSection props={{}} />);
    expect(container.querySelectorAll(".cc")).toHaveLength(6);

    fireEvent.click(screen.getByRole("button", { name: /healthcare/i }));

    expect(container.querySelectorAll(".cc.dim")).toHaveLength(4);
    expect(container.querySelector('[data-id="c5"]')).not.toHaveClass("dim");
    expect(container.querySelectorAll(".cc-viz")).toHaveLength(6);
    expect(container.querySelector("#crsFilt button.on")?.textContent).toContain("Healthcare");
  });

  it("switches the weekly timetable and summary by plan", () => {
    const { container } = render(<WeekPlanSection props={{}} />);
    expect(screen.getByText("¼")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Premium" }));

    expect(screen.getByText("mock + interview / week")).toBeInTheDocument();
    expect(container.querySelectorAll(".wk2-d")).toHaveLength(7);
    expect(container.querySelector(".wk2-dn")).not.toBeNull();
    expect(screen.getByRole("button", { name: "Premium" })).toHaveClass("on");
  });
});

describe("interactive package marketing widgets", () => {
  beforeEach(() => {
    window.history.pushState({}, "", "/packages");
  });

  it("renders exam teasers, class packs and the price curve", () => {
    const { container } = render(<PackageTeaserSection props={{}} />);

    expect(container.querySelectorAll(".pk-cat")).toHaveLength(3);
    expect(container.querySelectorAll(".pk-pack")).toHaveLength(4);
    expect(container.querySelector(".pk-curve svg")).not.toBeNull();
    expect(screen.getByText(/10 individual services from/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /build my ielts package/i })).toHaveAttribute("href", "/packages?exam=ielts#build");
  });

  it("builds an itemised package quote through the first four steps", () => {
    render(<PackageBuilderSection props={{}} />);

    fireEvent.click(screen.getByRole("button", { name: /IELTS Academic & General Training/i }));
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));
    fireEvent.click(screen.getByRole("button", { name: /Intermediate/i }));
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));
    fireEvent.click(screen.getByRole("button", { name: /Listening/i }));
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));
    fireEvent.click(screen.getByRole("button", { name: /8\s+Focus/i }));
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));

    expect(screen.getByText("8 live one-to-one classes")).toBeInTheDocument();
    expect(screen.getByText("1 skill module")).toBeInTheDocument();
    expect(screen.getByText(/VAT \(Italy\) 22%/)).toBeInTheDocument();
    expect(screen.getByText(/Choose your/i)).toBeInTheDocument();
  });

  it("uses enquiry-only copy rather than card collection on the confirmation step", () => {
    render(<PackageBuilderSection props={{ initialExam: "ielts", initialPack: 8 }} />);

    // The query-derived exam starts at level selection. Complete the minimum path.
    fireEvent.click(screen.getByRole("button", { name: /Intermediate/i }));
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));
    fireEvent.click(screen.getByRole("button", { name: /Listening/i }));
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));

    fireEvent.change(screen.getByLabelText("Full name"), { target: { value: "Priya Sharma" } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "priya@example.com" } });
    fireEvent.change(screen.getByLabelText("Phone / WhatsApp"), { target: { value: "+919000000000" } });
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));

    expect(screen.getByText(/No card is collected here/i)).toBeInTheDocument();
    expect(screen.queryByLabelText(/card number/i)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /submit enrolment enquiry/i })).toBeInTheDocument();
  });

  it("filters services and submits a service enquiry without payment fields", () => {
    render(<PackageServicesSection props={{}} />);

    fireEvent.click(screen.getByRole("button", { name: "TOEFL" }));
    expect(screen.queryByText("IELTS Writing Task 1 Assessment")).not.toBeInTheDocument();
    expect(screen.getByText("TOEFL Writing Feedback")).toBeInTheDocument();

    const card = screen.getByText("TOEFL Writing Feedback").closest("article");
    expect(card).not.toBeNull();
    fireEvent.click(within(card as HTMLElement).getByRole("button", { name: /enquire/i }));
    fireEvent.click(screen.getByRole("button", { name: "More" }));
    expect(screen.getByText("€53.68")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Full name"), { target: { value: "Li Chen" } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "li@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: /send enquiry/i }));

    expect(screen.getByText("Enquiry received")).toBeInTheDocument();
    expect(screen.getByText(/No payment has been taken/i)).toBeInTheDocument();
    expect(screen.queryByLabelText(/card number/i)).not.toBeInTheDocument();
  });
});

describe("results experience widgets", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("reveals a sealed certificate and updates the progress rail", () => {
    render(<ResultsExperienceSection props={{}} />);

    expect(screen.getByText("0 of 4")).toBeInTheDocument();
    expect(screen.getByText("BLOOM DEPARTURES · RESULTS")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /reveal the result for priya sharma/i }));

    expect(screen.getByText("1 of 4")).toBeInTheDocument();
    expect(screen.getByText(/Keep going — 3 still sealed/i)).toBeInTheDocument();
    expect(screen.getByText(/Her position drifted in every body paragraph/i)).toBeInTheDocument();
  });

  it("shows examiner feedback after a guess-the-band answer", () => {
    render(<ResultsExperienceSection props={{}} />);
    const game = document.getElementById("gb");
    expect(game).not.toBeNull();

    fireEvent.click(within(game as HTMLElement).getByRole("button", { name: "5.5" }));

    expect(screen.getByText("The examiner’s verdict")).toBeInTheDocument();
    expect(screen.getByText(/Spot on — that is examiner thinking/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /next sentence/i })).toBeInTheDocument();
  });
});
