import { describe, expect, it } from "vitest";
import {
  buildWidgetSnapshot,
  computeLoggingStreak,
  parseCheckinDeepLink,
} from "../widget";
import type { MoodEntry, PersistedDataV1 } from "../types";

function makeEntry(mood: MoodEntry["mood"], memo = ""): MoodEntry {
  return { mood, tags: [], goodThing: "", memo, updatedAt: "" };
}

function makeData(
  entries: Readonly<Record<string, MoodEntry>>
): PersistedDataV1 {
  return {
    schemaVersion: 1,
    entries,
    comforts: [],
    cycle: {
      enabled: true,
      peekOpen: true,
      insightsCycleOpen: true,
      loggedStarts: ["2026-12-02"],
      cycleLength: 28,
      periodLength: 5,
      onboardingCompleted: true,
    },
    settings: {
      theme: "light",
      reminderEnabled: true,
      reminderTime: "오후 9:30",
      biometricEnabled: false,
      fontPreset: "pretendard",
    },
  };
}

describe("computeLoggingStreak", () => {
  it("returns 0 when entries are empty", () => {
    expect(computeLoggingStreak({}, "2026-12-26")).toBe(0);
  });

  it("counts consecutive days ending on todayKey", () => {
    const entries = {
      "2026-12-26": makeEntry("calm"),
      "2026-12-25": makeEntry("joy"),
      "2026-12-24": makeEntry("neutral"),
      // gap on 23
      "2026-12-22": makeEntry("tired"),
    };
    expect(computeLoggingStreak(entries, "2026-12-26")).toBe(3);
  });

  it("falls back to yesterday when today is not logged yet", () => {
    const entries = {
      "2026-12-25": makeEntry("calm"),
      "2026-12-24": makeEntry("joy"),
      "2026-12-22": makeEntry("tired"),
    };
    expect(computeLoggingStreak(entries, "2026-12-26")).toBe(2);
  });

  it("returns 0 when both today and yesterday are missing", () => {
    const entries = {
      "2026-12-23": makeEntry("calm"),
    };
    expect(computeLoggingStreak(entries, "2026-12-26")).toBe(0);
  });
});

describe("buildWidgetSnapshot", () => {
  it("builds snapshot with 6 quick moods and excludes sensitive cycle data", () => {
    const data = makeData({
      "2026-12-26": makeEntry("calm", "따뜻한 아침"),
      "2026-12-25": makeEntry("joy"),
      "2026-11-30": makeEntry("neutral"),
    });

    const snap = buildWidgetSnapshot(data, "2026-12-26");
    expect(snap.dateKey).toBe("2026-12-26");
    expect(snap.todayMood).toBe("calm");
    expect(snap.todayMoodLabel).toBe("평온");
    expect(snap.todayMoodHex).toBe("#8FB3A2");
    expect(snap.todayMemo).toBe("따뜻한 아침");
    expect(snap.streakDays).toBe(2);
    expect(snap.monthlyCount).toBe(2);
    expect(snap.quickMoods).toHaveLength(6);
    expect(snap.quickMoods[0]).toEqual({
      id: "calm",
      label: "평온",
      hex: "#8FB3A2",
      deepLink: "maumgyeol://checkin?mood=calm",
    });

    const json = JSON.stringify(snap);
    expect(json).not.toContain("cycle");
    expect(json).not.toContain("period");
    expect(json).not.toContain("ovulation");
    expect(json).not.toContain("2026-12-02");
  });

  it("sets today fields to null/empty when today is unlogged", () => {
    const snap = buildWidgetSnapshot(makeData({}), "2026-12-26");
    expect(snap.todayMood).toBeNull();
    expect(snap.todayMoodLabel).toBeNull();
    expect(snap.todayMoodHex).toBeNull();
    expect(snap.todayMemo).toBe("");
    expect(snap.streakDays).toBe(0);
    expect(snap.monthlyCount).toBe(0);
  });
});

describe("parseCheckinDeepLink", () => {
  it("parses native deep links with and without mood query", () => {
    expect(parseCheckinDeepLink("maumgyeol://checkin")).toEqual({
      action: "checkin",
    });
    expect(parseCheckinDeepLink("maumgyeol://checkin?mood=calm")).toEqual({
      action: "checkin",
      mood: "calm",
    });
    expect(parseCheckinDeepLink("maumgyeol://checkin?mood=invalid")).toEqual({
      action: "checkin",
    });
  });

  it("parses web query parameter and rejects unrelated URLs", () => {
    expect(
      parseCheckinDeepLink("https://juhee77.github.io/mindful-calendar/?checkin=joy")
    ).toEqual({
      action: "checkin",
      mood: "joy",
    });
    expect(parseCheckinDeepLink("https://example.com/other")).toBeNull();
    expect(parseCheckinDeepLink("maumgyeol://settings")).toBeNull();
    expect(parseCheckinDeepLink("")).toBeNull();
  });
});
