import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

vi.mock("./useMediaUpload", () => ({
  useMediaUpload: () => vi.fn().mockResolvedValue("https://cdn.test/img.png"),
}));

import { SiteEditor } from "./SiteEditor";
import type { SiteSection } from "./sections/types";

const heroSection: SiteSection = {
  id: "s1",
  label: "Hero",
  type: "hero",
  enabled: true,
  animation: null,
  props: {
    badge: "Old badge",
    headline: "Old headline",
    subhead: "Old subhead",
    primary_btn: { label: "Start", href: "/start" },
    secondary_btn: { label: "See", href: "/see" },
    stats_line: { students: "100", band_gain: "+1", reach_pct: "90%" },
    avatars: [],
  },
};

const statsSection: SiteSection = {
  id: "s2",
  label: "Stats",
  type: "stats_strip",
  enabled: true,
  animation: null,
  props: {
    items: [
      { label: "Students", value: "100", prefix: "", suffix: "" },
      { label: "Countries", value: "34", prefix: "", suffix: "" },
    ],
  },
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe("SiteEditor", () => {
  it("renders the form for the section type", () => {
    render(
      <SiteEditor
        section={heroSection}
        token="tok"
        onSave={vi.fn()}
        onClose={vi.fn()}
      />,
    );
    expect(screen.getByText("Hero")).toBeTruthy();
    expect(screen.getByDisplayValue("Old badge")).toBeTruthy();
    expect(screen.getByDisplayValue("Old headline")).toBeTruthy();
  });

  it("editing a field updates the draft and save calls onSave", async () => {
    const onSave = vi.fn();
    render(
      <SiteEditor
        section={heroSection}
        token="tok"
        onSave={onSave}
        onClose={vi.fn()}
      />,
    );

    const input = screen.getByDisplayValue("Old badge");
    fireEvent.change(input, { target: { value: "New badge" } });

    const saveBtn = screen.getAllByText("Save changes")[0];
    fireEvent.click(saveBtn);

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledTimes(1);
    });
    const saved = onSave.mock.calls[0][0] as SiteSection;
    expect(saved.props.badge).toBe("New badge");
    expect(saved.id).toBe("s1");
  });

  it("add/remove card in a list field works", async () => {
    const onSave = vi.fn();
    render(
      <SiteEditor
        section={statsSection}
        token="tok"
        onSave={onSave}
        onClose={vi.fn()}
      />,
    );

    expect(screen.getByDisplayValue("Students")).toBeTruthy();
    expect(screen.getByDisplayValue("100")).toBeTruthy();

    const addBtn = screen.getAllByText("+ Add item")[0];
    fireEvent.click(addBtn);

    expect(screen.getAllByDisplayValue("").length).toBeGreaterThan(0);

    const removeBtns = screen.getAllByText("✕");
    fireEvent.click(removeBtns[0]);

    const saveBtn = screen.getAllByText("Save changes")[0];
    fireEvent.click(saveBtn);

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledTimes(1);
    });
    const saved = onSave.mock.calls[0][0] as SiteSection;
    // started with 2, added 1 (→3), removed 1 (→2)
    expect(saved.props.items).toHaveLength(2);
  });



  it("edits deeply nested IELTS exam visual content", async () => {
    const onSave = vi.fn();
    const animatedHero: SiteSection = {
      id: "ielts-hero",
      label: "Animated page hero",
      type: "animated_hero",
      enabled: true,
      animation: null,
      props: {
        fx: "exams",
        exam_stage: {
          timer_label: "Reading · Passage 3",
          exams: [
            {
              name: "IELTS",
              value: "7.5",
              progress: 0.83,
              scale: "Band 0–9 · in half bands",
              cefr: "C1",
              cefr_label: "Advanced",
              skills: [{ name: "Listening", score: "8.0", percent: 89 }],
            },
          ],
        },
      },
    };
    render(
      <SiteEditor
        section={animatedHero}
        token="tok"
        onSave={onSave}
        onClose={vi.fn()}
      />,
    );

    fireEvent.change(screen.getByDisplayValue("Reading · Passage 3"), {
      target: { value: "Edited timer" },
    });
    fireEvent.change(screen.getByDisplayValue("8.0"), {
      target: { value: "9.5" },
    });
    fireEvent.click(screen.getAllByText("Save changes")[0]);

    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
    const saved = onSave.mock.calls[0][0] as SiteSection;
    const stage = saved.props.exam_stage as {
      timer_label: string;
      exams: { skills: { score: string }[] }[];
    };
    expect(stage.timer_label).toBe("Edited timer");
    expect(stage.exams[0].skills[0].score).toBe("9.5");
  });

  it("normalizes legacy positional table rows and edits nested cell text", async () => {
    const onSave = vi.fn();
    const tableSection: SiteSection = {
      id: "tbl-legacy",
      label: "Exam table",
      type: "data_table",
      enabled: true,
      animation: null,
      props: {
        columns: ["Section", "Time"],
        rows: [[{ text: "Listening", bold: true }, "30 min"]],
      },
    };
    render(
      <SiteEditor
        section={tableSection}
        token="tok"
        onSave={onSave}
        onClose={vi.fn()}
      />,
    );

    const input = screen.getByDisplayValue("30 min");
    fireEvent.change(input, { target: { value: "31 min" } });
    fireEvent.click(screen.getAllByText("Save changes")[0]);

    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
    const saved = onSave.mock.calls[0][0] as SiteSection;
    const rows = saved.props.rows as { cells: Record<string, unknown>[] }[];
    expect(rows[0].cells[0]).toMatchObject({ text: "Listening", bold: true });
    expect(rows[0].cells[1]).toMatchObject({ text: "31 min" });
  });

  it("creates missing nested groups when an image upload completes", async () => {
    const onSave = vi.fn();
    const navSection: SiteSection = {
      id: "nav-empty",
      label: "Navigation",
      type: "nav",
      enabled: true,
      animation: null,
      props: {},
    };
    render(
      <SiteEditor
        section={navSection}
        token="tok"
        onSave={onSave}
        onClose={vi.fn()}
      />,
    );

    fireEvent.click(screen.getAllByText("Replace image")[0]);
    const input = document.querySelector('input[type="file"]');
    expect(input).toBeTruthy();
    fireEvent.change(input as HTMLInputElement, {
      target: { files: [new File(["png"], "logo.png", { type: "image/png" })] },
    });

    await waitFor(() => {
      expect(document.querySelector("img.site-edit-thumb")?.getAttribute("src")).toBe(
        "https://cdn.test/img.png",
      );
    });
    fireEvent.click(screen.getAllByText("Save changes")[0]);
    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
    const saved = onSave.mock.calls[0][0] as SiteSection;
    expect((saved.props.brand as { logo_url?: string }).logo_url).toBe(
      "https://cdn.test/img.png",
    );
  });

  it("close calls onClose", () => {
    const onClose = vi.fn();
    render(
      <SiteEditor
        section={heroSection}
        token="tok"
        onSave={vi.fn()}
        onClose={onClose}
      />,
    );
    fireEvent.click(screen.getAllByText("Cancel")[0]);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
