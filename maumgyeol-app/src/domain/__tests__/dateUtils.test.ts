import { describe, expect, it } from "vitest";
import {
  addDaysToKey,
  diffDays,
  formatDateKey,
  formatDotDate,
  formatKoreanDate,
  formatMonthDay,
  getDaysInMonth,
  getFirstWeekdayOfMonth,
  getTodayKey,
  isValidDateKey,
  parseDateKey,
} from "../dateUtils";

describe("dateUtils", () => {
  it("validates YYYY-MM-DD date keys strictly", () => {
    expect(isValidDateKey("2026-12-23")).toBe(true);
    expect(isValidDateKey("2024-02-29")).toBe(true); // leap year
    expect(isValidDateKey("2026-02-29")).toBe(false); // non-leap year
    expect(isValidDateKey("2026-13-01")).toBe(false);
    expect(isValidDateKey("2026-00-10")).toBe(false);
    expect(isValidDateKey("2026-12-32")).toBe(false);
    expect(isValidDateKey("26-12-01")).toBe(false);
    expect(isValidDateKey("")).toBe(false);
  });

  it("parses and formats date keys accurately", () => {
    expect(parseDateKey("2026-01-05")).toEqual({ year: 2026, month: 1, day: 5 });
    expect(formatDateKey(2026, 1, 5)).toBe("2026-01-05");
    expect(formatDateKey(2026, 12, 23)).toBe("2026-12-23");
  });

  it("returns local today key in YYYY-MM-DD format", () => {
    const sample = new Date(2026, 11, 23, 23, 59, 0);
    expect(getTodayKey(sample)).toBe("2026-12-23");
  });

  it("adds days across month and year boundaries without timezone drift", () => {
    expect(addDaysToKey("2026-12-02", 28)).toBe("2026-12-30");
    expect(addDaysToKey("2026-12-30", 4)).toBe("2027-01-03");
    expect(addDaysToKey("2026-12-30", -14)).toBe("2026-12-16");
    expect(addDaysToKey("2024-02-28", 1)).toBe("2024-02-29");
    expect(addDaysToKey("2026-03-01", -1)).toBe("2026-02-28");
  });

  it("computes exact day differences", () => {
    expect(diffDays("2026-12-23", "2026-12-30")).toBe(7);
    expect(diffDays("2026-12-30", "2026-12-23")).toBe(-7);
    expect(diffDays("2026-12-02", "2026-12-23")).toBe(21);
    expect(diffDays("2026-12-23", "2026-12-23")).toBe(0);
  });

  it("computes month length and first weekday", () => {
    expect(getDaysInMonth(2026, 12)).toBe(31);
    expect(getDaysInMonth(2026, 2)).toBe(28);
    expect(getDaysInMonth(2024, 2)).toBe(29);
    // 2026-12-01 is Tuesday (2)
    expect(getFirstWeekdayOfMonth(2026, 12)).toBe(2);
  });

  it("formats display labels cleanly", () => {
    expect(formatKoreanDate("2026-12-23")).toBe("2026년 12월 23일 (수)");
    expect(formatMonthDay("2026-12-02")).toBe("12.02");
    expect(formatMonthDay("")).toBe("-");
    expect(formatDotDate("2026-12-21")).toBe("2026.12.21");
    expect(formatDotDate("")).toBe("");
  });
});
