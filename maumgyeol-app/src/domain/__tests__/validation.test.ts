import { describe, expect, it } from "vitest";
import {
  parsePersistedData,
  serializePersistedData,
  validateComfortText,
  validateGoodThing,
  validateMemo,
  validateTagName,
} from "../validation";
import type { PersistedDataV1 } from "../types";

const SAMPLE_DATA: PersistedDataV1 = {
  schemaVersion: 1,
  entries: {
    "2026-12-22": {
      mood: "calm",
      tags: ["휴식"],
      goodThing: "따뜻한 차 한 잔",
      memo: "조용히 마무리한 하루",
      updatedAt: "2026-12-22T12:00:00.000Z",
    },
  },
  comforts: [
    {
      id: "c1",
      type: "taste",
      text: "루이보스 차 마시기",
      date: "",
      favorite: true,
    },
  ],
  cycle: {
    enabled: true,
    peekOpen: false,
    insightsCycleOpen: false,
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
  },
};

describe("validation", () => {
  it("validates memo length and trims whitespace", () => {
    expect(validateMemo("  오늘 좋았다  ")).toEqual({ ok: true, value: "오늘 좋았다" });
    expect(validateMemo("가".repeat(80)).ok).toBe(true);
    expect(validateMemo("가".repeat(81)).ok).toBe(false);
  });

  it("validates goodThing length", () => {
    expect(validateGoodThing("  노을 보기 ")).toEqual({ ok: true, value: "노을 보기" });
    expect(validateGoodThing("가".repeat(61)).ok).toBe(false);
  });

  it("validates comfort text as non-empty and max 60 chars", () => {
    expect(validateComfortText("   ").ok).toBe(false);
    expect(validateComfortText("가".repeat(61)).ok).toBe(false);
    expect(validateComfortText("  산책 15분  ")).toEqual({ ok: true, value: "산책 15분" });
  });

  it("round-trips valid PersistedDataV1 JSON cleanly", () => {
    const raw = serializePersistedData(SAMPLE_DATA);
    const parsed = parsePersistedData(raw);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.data).toEqual(SAMPLE_DATA);
    }
  });

  it("rejects malformed JSON, wrong schemaVersion, or invalid entries", () => {
    expect(parsePersistedData("not-json").ok).toBe(false);
    expect(parsePersistedData(JSON.stringify({ schemaVersion: 2 })).ok).toBe(false);
    expect(
      parsePersistedData(
        JSON.stringify({
          ...SAMPLE_DATA,
          entries: {
            "bad-date": { mood: "calm", tags: [], goodThing: "", memo: "", updatedAt: "" },
          },
        })
      ).ok
    ).toBe(false);
    expect(
      parsePersistedData(
        JSON.stringify({
          ...SAMPLE_DATA,
          entries: {
            "2026-12-22": { mood: "invalid_mood", tags: [], goodThing: "", memo: "", updatedAt: "" },
          },
        })
      ).ok
    ).toBe(false);
    expect(
      parsePersistedData(
        JSON.stringify({
          ...SAMPLE_DATA,
          comforts: [{ id: "1", type: "unknown", text: "x", date: "", favorite: false }],
        })
      ).ok
    ).toBe(false);
  });

  it("validates custom tag names (trim, strip #, length, duplicates)", () => {
    expect(validateTagName("  #카페  ", ["수면", "일"])).toEqual({
      ok: true,
      value: "카페",
    });
    expect(validateTagName("   ", [])).toMatchObject({ ok: false });
    expect(validateTagName("###", [])).toMatchObject({ ok: false });
    expect(validateTagName("가".repeat(15), [])).toMatchObject({ ok: false });
    expect(validateTagName("#수면", ["수면", "일"])).toMatchObject({ ok: false });
    expect(validateTagName("가".repeat(14), [])).toEqual({
      ok: true,
      value: "가".repeat(14),
    });
  });

  it("supports optional settings.customTags in parsePersistedData", () => {
    const withTags: PersistedDataV1 = {
      ...SAMPLE_DATA,
      settings: {
        ...SAMPLE_DATA.settings,
        customTags: ["카페", "반려동물"],
      },
    };
    const parsedWith = parsePersistedData(serializePersistedData(withTags));
    expect(parsedWith.ok).toBe(true);
    if (parsedWith.ok) {
      expect(parsedWith.data.settings.customTags).toEqual(["카페", "반려동물"]);
    }

    // Legacy backup without customTags still restores cleanly
    const parsedLegacy = parsePersistedData(serializePersistedData(SAMPLE_DATA));
    expect(parsedLegacy.ok).toBe(true);
    if (parsedLegacy.ok) {
      expect(parsedLegacy.data.settings.customTags).toBeUndefined();
    }

    // Invalid customTags rejected
    const bad = parsePersistedData(
      JSON.stringify({
        ...SAMPLE_DATA,
        settings: { ...SAMPLE_DATA.settings, customTags: ["", 123] },
      })
    );
    expect(bad.ok).toBe(false);
  });

  it("supports optional settings.fontPreset with legacy compatibility", () => {
    for (const preset of ["pretendard", "gowun", "system"] as const) {
      const withPreset: PersistedDataV1 = {
        ...SAMPLE_DATA,
        settings: { ...SAMPLE_DATA.settings, fontPreset: preset },
      };
      const parsed = parsePersistedData(serializePersistedData(withPreset));
      expect(parsed.ok).toBe(true);
      if (parsed.ok) {
        expect(parsed.data.settings.fontPreset).toBe(preset);
      }
    }

    const parsedLegacy = parsePersistedData(serializePersistedData(SAMPLE_DATA));
    expect(parsedLegacy.ok).toBe(true);
    if (parsedLegacy.ok) {
      expect(parsedLegacy.data.settings.fontPreset).toBeUndefined();
    }

    const bad = parsePersistedData(
      JSON.stringify({
        ...SAMPLE_DATA,
        settings: { ...SAMPLE_DATA.settings, fontPreset: "comic-sans" },
      })
    );
    expect(bad.ok).toBe(false);
  });
});
