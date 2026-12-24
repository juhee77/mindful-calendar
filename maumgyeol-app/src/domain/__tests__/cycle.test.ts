import { describe, expect, it } from "vitest";
import {
  computeCycleSchedule,
  getCycleDayStatus,
  toggleLoggedStart,
} from "../cycle";
import type { CycleSettings } from "../types";

const BASE_CYCLE: CycleSettings = Object.freeze({
  enabled: true,
  peekOpen: false,
  insightsCycleOpen: false,
  loggedStarts: Object.freeze(["2026-12-02"]),
  cycleLength: 28,
  periodLength: 5,
  onboardingCompleted: true,
});

describe("cycle", () => {
  it("returns empty schedule when cycle tracking is disabled", () => {
    const schedule = computeCycleSchedule(
      { ...BASE_CYCLE, enabled: false },
      "2026-12-23"
    );
    expect(schedule.enabled).toBe(false);
    expect(schedule.nextPeriodStart).toBe("");
    expect(getCycleDayStatus("2026-12-02", schedule)).toBeNull();
  });

  it("returns enabled empty schedule when no start date is logged", () => {
    const schedule = computeCycleSchedule(
      { ...BASE_CYCLE, loggedStarts: [] },
      "2026-12-23"
    );
    expect(schedule.enabled).toBe(true);
    expect(schedule.latestStart).toBe("");
  });

  it("calculates ovulation, fertile window, and next period accurately", () => {
    const schedule = computeCycleSchedule(BASE_CYCLE, "2026-12-23");

    expect(schedule.enabled).toBe(true);
    expect(schedule.latestStart).toBe("2026-12-02");
    expect(schedule.cycleDay).toBe(22);
    expect(schedule.nextPeriodStart).toBe("2026-12-30");
    expect(schedule.nextPeriodEnd).toBe("2027-01-03");
    expect(schedule.daysUntilNextPeriod).toBe(7);
    expect(schedule.currentOvulation).toBe("2026-12-16");
    expect(schedule.fertileStart).toBe("2026-12-11");
    expect(schedule.fertileEnd).toBe("2026-12-17");

    expect(schedule.periodDays["2026-12-02"]).toBe(1);
    expect(schedule.periodDays["2026-12-06"]).toBe(5);
    expect(schedule.periodDays["2026-12-07"]).toBeUndefined();
    expect(schedule.predictedPeriodDays["2026-12-30"]).toBe(1);
    expect(schedule.predictedPeriodDays["2027-01-03"]).toBe(5);
    expect(schedule.ovulationDays["2026-12-16"]).toBe(true);
    expect(schedule.fertileDays["2026-12-11"]).toBe(true);
    expect(schedule.fertileDays["2026-12-17"]).toBe(true);
    expect(schedule.fertileDays["2026-12-16"]).toBeUndefined();
  });

  it("advances next period start forward when latest logged start is old", () => {
    const oldCycle: CycleSettings = {
      ...BASE_CYCLE,
      loggedStarts: ["2026-09-01"],
      cycleLength: 28,
    };
    const schedule = computeCycleSchedule(oldCycle, "2026-12-23");
    expect(schedule.daysUntilNextPeriod).toBeGreaterThanOrEqual(0);
    expect(schedule.nextPeriodStart >= "2026-12-23").toBe(true);
  });

  it("clamps cycle length (21..45) and period length (2..10)", () => {
    const extreme: CycleSettings = {
      ...BASE_CYCLE,
      cycleLength: 10,
      periodLength: 20,
    };
    const schedule = computeCycleSchedule(extreme, "2026-12-02");
    expect(schedule.nextPeriodStart).toBe("2026-12-23"); // +21
    expect(Object.keys(schedule.periodDays).length).toBe(10); // clamped 10
  });

  it("reports day status labels with proper priority", () => {
    const schedule = computeCycleSchedule(BASE_CYCLE, "2026-12-23");
    expect(getCycleDayStatus("2026-12-03", schedule)).toEqual({
      kind: "period",
      label: "생리 2일차 · 기록됨",
      dayNumber: 2,
    });
    expect(getCycleDayStatus("2026-12-16", schedule)?.kind).toBe("ovulation");
    expect(getCycleDayStatus("2026-12-14", schedule)?.kind).toBe("fertile");
    expect(getCycleDayStatus("2026-12-30", schedule)?.kind).toBe("predicted");
    expect(getCycleDayStatus("2026-12-22", schedule)?.kind).toBe("none");
  });

  it("toggles logged start dates immutably and keeps them sorted", () => {
    const original = Object.freeze(["2026-12-02"]);
    const added = toggleLoggedStart(original, "2026-11-04");
    expect(added).toEqual(["2026-11-04", "2026-12-02"]);
    expect(original).toEqual(["2026-12-02"]);

    const removed = toggleLoggedStart(added, "2026-12-02");
    expect(removed).toEqual(["2026-11-04"]);
  });
});
