import { addDaysToKey } from "./dateUtils";
import { MOOD_MAP, MOODS, VALID_MOOD_IDS } from "./moods";
import type {
  CheckinDeepLink,
  MoodEntry,
  MoodId,
  PersistedDataV1,
  WidgetSnapshot,
} from "./types";

export const WIDGET_STORAGE_KEY = "maumgyeol:widget:v1";
export const WIDGET_APP_GROUP = "group.com.maumgyeol.app";
export const ANDROID_WIDGET_NAME = "MaumgyeolWidget";

export function computeLoggingStreak(
  entries: Readonly<Record<string, MoodEntry>>,
  todayKey: string
): number {
  let cursor = todayKey;
  if (!entries[cursor]) {
    const yesterday = addDaysToKey(todayKey, -1);
    if (!entries[yesterday]) {
      return 0;
    }
    cursor = yesterday;
  }

  let streak = 0;
  while (entries[cursor]) {
    streak += 1;
    cursor = addDaysToKey(cursor, -1);
  }
  return streak;
}

export function buildWidgetSnapshot(
  data: PersistedDataV1,
  todayKey: string
): WidgetSnapshot {
  const todayEntry = data.entries[todayKey];
  const todayMoodDef = todayEntry ? MOOD_MAP[todayEntry.mood] : null;
  const monthPrefix = todayKey.slice(0, 7);
  const monthlyCount = Object.keys(data.entries).filter((k) =>
    k.startsWith(monthPrefix)
  ).length;

  // Strictly omit any menstrual/ovulation fields for home/lock screen privacy
  return {
    dateKey: todayKey,
    todayMood: todayEntry ? todayEntry.mood : null,
    todayMoodLabel: todayMoodDef ? todayMoodDef.label : null,
    todayMoodHex: todayMoodDef ? todayMoodDef.hex : null,
    todayMemo: todayEntry ? todayEntry.memo : "",
    streakDays: computeLoggingStreak(data.entries, todayKey),
    monthlyCount,
    quickMoods: MOODS.map((m) => ({
      id: m.id,
      label: m.label,
      hex: m.hex,
      deepLink: `maumgyeol://checkin?mood=${m.id}`,
    })),
  };
}

export function parseCheckinDeepLink(rawUrl: string): CheckinDeepLink | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    const isNativeCheckin =
      parsed.protocol === "maumgyeol:" &&
      (parsed.hostname === "checkin" || parsed.pathname === "/checkin");

    if (isNativeCheckin) {
      const moodParam = parsed.searchParams.get("mood");
      if (moodParam && VALID_MOOD_IDS.has(moodParam)) {
        return { action: "checkin", mood: moodParam as MoodId };
      }
      return { action: "checkin" };
    }

    const webCheckin = parsed.searchParams.get("checkin");
    if (webCheckin !== null) {
      if (VALID_MOOD_IDS.has(webCheckin)) {
        return { action: "checkin", mood: webCheckin as MoodId };
      }
      return { action: "checkin" };
    }

    return null;
  } catch {
    return null;
  }
}
