import { addDaysToKey, diffDays, isValidDateKey } from "./dateUtils";
import type { CycleDayStatus, CycleSchedule, CycleSettings } from "./types";

export const MIN_CYCLE_LENGTH = 21;
export const MAX_CYCLE_LENGTH = 45;
export const MIN_PERIOD_LENGTH = 2;
export const MAX_PERIOD_LENGTH = 10;

export function clampCycleLength(value: number): number {
  return Math.min(MAX_CYCLE_LENGTH, Math.max(MIN_CYCLE_LENGTH, Math.round(value) || 28));
}

export function clampPeriodLength(value: number): number {
  return Math.min(MAX_PERIOD_LENGTH, Math.max(MIN_PERIOD_LENGTH, Math.round(value) || 5));
}

export function computeCycleSchedule(
  cycle: CycleSettings,
  referenceTodayKey: string
): CycleSchedule {
  const empty: CycleSchedule = {
    enabled: false,
    latestStart: "",
    periodDays: {},
    predictedPeriodDays: {},
    ovulationDays: {},
    fertileDays: {},
    cycleDay: 0,
    nextPeriodStart: "",
    nextPeriodEnd: "",
    daysUntilNextPeriod: 0,
    currentOvulation: "",
    fertileStart: "",
    fertileEnd: "",
  };

  if (!cycle.enabled) return empty;
  const starts = cycle.loggedStarts.filter(isValidDateKey).slice().sort();
  if (starts.length === 0) return { ...empty, enabled: true };

  const cycleLen = clampCycleLength(cycle.cycleLength);
  const periodLen = clampPeriodLength(cycle.periodLength);
  const latestStart = starts[starts.length - 1];

  const periodDays: Record<string, number> = {};
  for (const startKey of starts) {
    for (let i = 0; i < periodLen; i++) {
      periodDays[addDaysToKey(startKey, i)] = i + 1;
    }
  }

  const predictedPeriodDays: Record<string, number> = {};
  const ovulationDays: Record<string, boolean> = {};
  const fertileDays: Record<string, boolean> = {};

  for (let k = 1; k <= 4; k++) {
    const projStart = addDaysToKey(latestStart, cycleLen * k);
    for (let i = 0; i < periodLen; i++) {
      const pKey = addDaysToKey(projStart, i);
      if (periodDays[pKey] === undefined) {
        predictedPeriodDays[pKey] = i + 1;
      }
    }
    const ovuKey = addDaysToKey(projStart, -14);
    ovulationDays[ovuKey] = true;
    for (let f = -5; f <= 1; f++) {
      if (f !== 0) fertileDays[addDaysToKey(ovuKey, f)] = true;
    }
  }

  let nextPeriodStart = addDaysToKey(latestStart, cycleLen);
  let guard = 0;
  while (diffDays(referenceTodayKey, nextPeriodStart) < 0 && guard < 120) {
    nextPeriodStart = addDaysToKey(nextPeriodStart, cycleLen);
    guard += 1;
  }

  const nextPeriodEnd = addDaysToKey(nextPeriodStart, periodLen - 1);
  const daysUntilNextPeriod = diffDays(referenceTodayKey, nextPeriodStart);
  const currentOvulation = addDaysToKey(nextPeriodStart, -14);
  const fertileStart = addDaysToKey(currentOvulation, -5);
  const fertileEnd = addDaysToKey(currentOvulation, 1);
  const cycleDay = diffDays(latestStart, referenceTodayKey) + 1;

  return {
    enabled: true,
    latestStart,
    periodDays,
    predictedPeriodDays,
    ovulationDays,
    fertileDays,
    cycleDay,
    nextPeriodStart,
    nextPeriodEnd,
    daysUntilNextPeriod,
    currentOvulation,
    fertileStart,
    fertileEnd,
  };
}

export function getCycleDayStatus(
  dateKey: string,
  schedule: CycleSchedule
): CycleDayStatus | null {
  if (!schedule.enabled) return null;
  if (schedule.periodDays[dateKey] !== undefined) {
    const dayNumber = schedule.periodDays[dateKey];
    return {
      kind: "period",
      label: `생리 ${dayNumber}일차 · 기록됨`,
      dayNumber,
    };
  }
  if (schedule.ovulationDays[dateKey]) {
    return { kind: "ovulation", label: "예상 배란일" };
  }
  if (schedule.fertileDays[dateKey]) {
    return { kind: "fertile", label: "가임기 예상" };
  }
  if (schedule.predictedPeriodDays[dateKey] !== undefined) {
    const dayNumber = schedule.predictedPeriodDays[dateKey];
    return {
      kind: "predicted",
      label: `생리 예정 ${dayNumber}일차`,
      dayNumber,
    };
  }
  return { kind: "none", label: "리듬 기록 없음" };
}

export function toggleLoggedStart(
  loggedStarts: readonly string[],
  dateKey: string
): readonly string[] {
  if (loggedStarts.includes(dateKey)) {
    return loggedStarts.filter((d) => d !== dateKey);
  }
  return [...loggedStarts, dateKey].sort();
}
