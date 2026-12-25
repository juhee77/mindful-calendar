import { describe, expect, it } from "vitest";
import {
  addComfortItem,
  addCustomTag,
  declineCycleOnboarding,
  deleteComfortItem,
  deleteMoodEntry,
  removeCustomTag,
  saveCycleConfig,
  toggleComfortFavorite,
  toggleCyclePeek,
  toggleInsightsCycleDrawer,
  togglePeriodStartDate,
  upsertMoodEntry,
} from "../reducers";
import type { PersistedDataV1 } from "../types";

function makeBase(): PersistedDataV1 {
  return Object.freeze({
    schemaVersion: 1,
    entries: Object.freeze({}),
    comforts: Object.freeze([
      Object.freeze({
        id: "c1",
        type: "taste" as const,
        text: "루이보스 차",
        date: "",
        favorite: false,
      }),
    ]),
    cycle: Object.freeze({
      enabled: true,
      peekOpen: false,
      insightsCycleOpen: false,
      loggedStarts: Object.freeze(["2026-12-02"]),
      cycleLength: 28,
      periodLength: 5,
      onboardingCompleted: true,
    }),
    settings: Object.freeze({
      theme: "light" as const,
      reminderEnabled: true,
      reminderTime: "오후 9:30",
      biometricEnabled: false,
    }),
  });
}

describe("reducers (immutability & business rules)", () => {
  it("upserts mood entry, syncs goodThing to comforts, and avoids duplicates", () => {
    const base = makeBase();
    const next = upsertMoodEntry(
      base,
      "2026-12-23",
      {
        mood: "joy",
        tags: ["산책"],
        goodThing: "  노을 산책  ",
        syncComfort: true,
        memo: "  상쾌했다  ",
        isPeriodStart: true,
      },
      "2026-12-23T12:00:00.000Z",
      "c-new"
    );

    expect(base.entries["2026-12-23"]).toBeUndefined();
    expect(base.comforts).toHaveLength(1);
    expect(next.entries["2026-12-23"]).toEqual({
      mood: "joy",
      tags: ["산책"],
      goodThing: "노을 산책",
      memo: "상쾌했다",
      updatedAt: "2026-12-23T12:00:00.000Z",
    });
    expect(next.comforts[0]).toEqual({
      id: "c-new",
      type: "moment",
      text: "노을 산책",
      date: "2026-12-23",
      favorite: false,
    });
    expect(next.cycle.loggedStarts).toEqual(["2026-12-02", "2026-12-23"]);

    // Saving same goodThing again should not duplicate comfort item
    const next2 = upsertMoodEntry(
      next,
      "2026-12-24",
      {
        mood: "calm",
        tags: [],
        goodThing: "노을 산책",
        syncComfort: true,
        memo: "",
        isPeriodStart: false,
      },
      "2026-12-24T12:00:00.000Z",
      "c-dup"
    );
    expect(next2.comforts).toHaveLength(2);
  });

  it("removes period start when unchecked during upsert", () => {
    const base = makeBase();
    const next = upsertMoodEntry(
      base,
      "2026-12-02",
      {
        mood: "neutral",
        tags: [],
        goodThing: "",
        syncComfort: false,
        memo: "",
        isPeriodStart: false,
      },
      "2026-12-02T12:00:00.000Z",
      "c-x"
    );
    expect(next.cycle.loggedStarts).toEqual([]);
  });

  it("deletes mood entry immutably", () => {
    const base = upsertMoodEntry(
      makeBase(),
      "2026-12-23",
      { mood: "calm", tags: [], goodThing: "", syncComfort: false, memo: "", isPeriodStart: false },
      "2026-12-23T12:00:00.000Z",
      "c-x"
    );
    const after = deleteMoodEntry(base, "2026-12-23");
    expect(base.entries["2026-12-23"]).toBeDefined();
    expect(after.entries["2026-12-23"]).toBeUndefined();
  });

  it("adds, favorites, and deletes comfort items immutably", () => {
    const base = makeBase();
    const added = addComfortItem(base, "taste", "  따뜻한 이불  ", "2026-12-23", "c2");
    expect(added.comforts).toHaveLength(2);
    expect(added.comforts[0].text).toBe("따뜻한 이불");

    const faved = toggleComfortFavorite(added, "c2");
    expect(faved.comforts[0].favorite).toBe(true);
    expect(added.comforts[0].favorite).toBe(false);

    const deleted = deleteComfortItem(faved, "c2");
    expect(deleted.comforts).toHaveLength(1);
  });

  it("handles cycle onboarding, config save, peek toggle, drawer toggle, and start toggle", () => {
    const base = makeBase();
    const declined = declineCycleOnboarding(base);
    expect(declined.cycle.enabled).toBe(false);
    expect(declined.cycle.peekOpen).toBe(false);
    expect(declined.cycle.onboardingCompleted).toBe(true);

    const saved = saveCycleConfig(declined, {
      lastStart: "2026-12-05",
      cycleLength: 30,
      periodLength: 4,
    });
    expect(saved.cycle.enabled).toBe(true);
    expect(saved.cycle.peekOpen).toBe(true);
    expect(saved.cycle.cycleLength).toBe(30);
    expect(saved.cycle.periodLength).toBe(4);
    expect(saved.cycle.loggedStarts).toContain("2026-12-05");

    const peekOff = toggleCyclePeek(saved);
    expect(peekOff.cycle.peekOpen).toBe(false);

    const drawerOn = toggleInsightsCycleDrawer(peekOff);
    expect(drawerOn.cycle.insightsCycleOpen).toBe(true);

    const toggled = togglePeriodStartDate(drawerOn, "2026-12-23");
    expect(toggled.cycle.loggedStarts).toContain("2026-12-23");
  });

  it("adds and removes custom tags immutably with deduplication and max limit", () => {
    const base = makeBase();
    const added = addCustomTag(base, "  #카페  ");
    expect(base.settings.customTags).toBeUndefined();
    expect(added.settings.customTags).toEqual(["카페"]);

    // Duplicate of default tag or existing custom tag is a no-op
    expect(addCustomTag(added, "수면")).toBe(added);
    expect(addCustomTag(added, "#카페")).toBe(added);
    expect(addCustomTag(added, "   ")).toBe(added);

    // Respects max 20 custom tags
    let filled = added;
    for (let i = 0; i < 25; i++) {
      filled = addCustomTag(filled, `태그${i}`);
    }
    expect(filled.settings.customTags).toHaveLength(20);

    const removed = removeCustomTag(added, "카페");
    expect(removed.settings.customTags).toEqual([]);
    expect(added.settings.customTags).toEqual(["카페"]);
  });
});
