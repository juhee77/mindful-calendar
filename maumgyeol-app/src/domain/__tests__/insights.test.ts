import { describe, expect, it } from "vitest";
import { computeMonthlyInsights, searchMoodEntries } from "../insights";
import type { MoodEntry } from "../types";

describe("computeMonthlyInsights", () => {
  it("handles empty month cleanly", () => {
    const res = computeMonthlyInsights({}, 2026, 12);
    expect(res.totalLogged).toBe(0);
    expect(res.topMood).toBeNull();
    expect(res.topMoodPct).toBe(0);
    expect(res.distribution).toHaveLength(6);
    expect(res.distribution.every((d) => d.count === 0 && d.pct === 0)).toBe(true);
    expect(res.tagPatterns).toEqual([]);
  });

  it("computes counts, percentages, top mood, and top 3 tag patterns", () => {
    const entries: Readonly<Record<string, MoodEntry>> = {
      "2026-12-01": { mood: "calm", tags: ["휴식", "독서"], goodThing: "", memo: "", updatedAt: "" },
      "2026-12-02": { mood: "calm", tags: ["휴식", "산책"], goodThing: "", memo: "", updatedAt: "" },
      "2026-12-03": { mood: "joy", tags: ["산책", "음악"], goodThing: "", memo: "", updatedAt: "" },
      "2026-12-04": { mood: "tired", tags: ["일"], goodThing: "", memo: "", updatedAt: "" },
      // Different month should be ignored
      "2026-11-30": { mood: "heavy", tags: ["일", "관계"], goodThing: "", memo: "", updatedAt: "" },
    };

    const res = computeMonthlyInsights(entries, 2026, 12);
    expect(res.totalLogged).toBe(4);
    expect(res.topMood).toBe("calm");
    expect(res.topMoodPct).toBe(50);

    const calmDist = res.distribution.find((d) => d.mood === "calm");
    const joyDist = res.distribution.find((d) => d.mood === "joy");
    expect(calmDist).toEqual({ mood: "calm", count: 2, pct: 50 });
    expect(joyDist).toEqual({ mood: "joy", count: 1, pct: 25 });

    expect(res.tagPatterns.length).toBeLessThanOrEqual(3);
    expect(res.tagPatterns[0]).toEqual({
      tag: "휴식",
      count: 2,
      dominantMood: "calm",
    });
  });
});

describe("searchMoodEntries", () => {
  const entries: Readonly<Record<string, MoodEntry>> = {
    "2026-12-01": {
      mood: "calm",
      tags: ["휴식", "독서"],
      goodThing: "따뜻한 루이보스 차",
      memo: "조용히 보내며 마음을 정리했다",
      updatedAt: "",
    },
    "2026-12-10": {
      mood: "joy",
      tags: ["산책", "Music"],
      goodThing: "노을 아래 산책",
      memo: "기분이 환해졌다",
      updatedAt: "",
    },
    "2026-12-05": {
      mood: "tired",
      tags: ["일"],
      goodThing: "",
      memo: "야근 후 피곤해서 일찍 잠들었다",
      updatedAt: "",
    },
  };

  it("returns empty list for blank query", () => {
    expect(searchMoodEntries(entries, "")).toEqual([]);
    expect(searchMoodEntries(entries, "   ")).toEqual([]);
  });

  it("matches memo, goodThing, tags (with or without #), and mood labels sorted newest first", () => {
    expect(searchMoodEntries(entries, "산책").map((r) => r.dateKey)).toEqual(["2026-12-10"]);
    expect(searchMoodEntries(entries, "#휴식").map((r) => r.dateKey)).toEqual(["2026-12-01"]);
    expect(searchMoodEntries(entries, "music").map((r) => r.dateKey)).toEqual(["2026-12-10"]);
    expect(searchMoodEntries(entries, "루이보스").map((r) => r.dateKey)).toEqual(["2026-12-01"]);
    expect(searchMoodEntries(entries, "평온").map((r) => r.dateKey)).toEqual(["2026-12-01"]);
    expect(searchMoodEntries(entries, "다").map((r) => r.dateKey)).toEqual([
      "2026-12-10",
      "2026-12-05",
      "2026-12-01",
    ]);
  });
});
