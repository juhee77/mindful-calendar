import { describe, expect, it } from "vitest";
import { buildMonthlyPosterModel, buildMonthlyPosterSvg } from "../poster";
import type { MoodEntry } from "../types";

function entry(mood: MoodEntry["mood"], memo = ""): MoodEntry {
  return { mood, tags: [], goodThing: "", memo, updatedAt: "" };
}

describe("monthly poster domain", () => {
  const entries: Readonly<Record<string, MoodEntry>> = {
    "2026-12-01": entry("calm", "조용한 시작"),
    "2026-12-02": entry("joy", "햇살"),
    "2026-12-03": entry("calm", "차 한 잔"),
    "2026-12-15": entry("tired"),
    // Different month should be ignored
    "2026-11-30": entry("heavy"),
  };

  it("builds a clean monthly poster model excluding sensitive fields", () => {
    const model = buildMonthlyPosterModel(entries, 2026, 12);
    expect(model.year).toBe(2026);
    expect(model.month).toBe(12);
    expect(model.leadingBlanks).toBe(2); // 2026-12-01 is Tuesday
    expect(model.days).toHaveLength(31);
    expect(model.days[0]).toEqual({
      day: 1,
      dateKey: "2026-12-01",
      mood: "calm",
      hex: "#8FB3A2",
    });
    expect(model.days[3]).toEqual({
      day: 4,
      dateKey: "2026-12-04",
      mood: null,
      hex: null,
    });
    expect(model.totalLogged).toBe(4);
    expect(model.topMood).toBe("calm");
    expect(model.topMoodLabel).toBe("평온");
    expect(model.topMoodPct).toBe(50);

    const json = JSON.stringify(model);
    expect(json).not.toContain("cycle");
    expect(json).not.toContain("period");
    expect(json).not.toContain("ovulation");
  });

  it("handles empty month cleanly", () => {
    const model = buildMonthlyPosterModel({}, 2026, 2);
    expect(model.days).toHaveLength(28);
    expect(model.totalLogged).toBe(0);
    expect(model.topMood).toBeNull();
    expect(model.topMoodLabel).toBeNull();
    expect(model.topMoodPct).toBe(0);
  });

  it("renders valid 1080x1350 SVG markup for light and dark themes", () => {
    const lightSvg = buildMonthlyPosterSvg(entries, 2026, 12, "light");
    expect(lightSvg).toContain('width="1080"');
    expect(lightSvg).toContain('height="1350"');
    expect(lightSvg).toContain("#FAF7F2");
    expect(lightSvg).toContain("2026년 12월");
    expect(lightSvg).toContain("<circle");
    expect(lightSvg).not.toContain("cycle");
    expect(lightSvg).not.toContain("ovulation");

    const darkSvg = buildMonthlyPosterSvg(entries, 2026, 12, "dark");
    expect(darkSvg).toContain("#171614");
    expect(darkSvg).toContain("2026년 12월");
  });
});
