import { pad2 } from "./dateUtils";
import { MOOD_MAP, MOODS } from "./moods";
import type { MonthlyInsights, MoodEntry, MoodId, MoodSearchResult } from "./types";

export function computeMonthlyInsights(
  entries: Readonly<Record<string, MoodEntry>>,
  year: number,
  month: number
): MonthlyInsights {
  const prefix = `${year}-${pad2(month)}-`;
  const monthEntries = Object.keys(entries)
    .filter((key) => key.startsWith(prefix))
    .map((key) => entries[key]);

  const totalLogged = monthEntries.length;
  const counts: Record<MoodId, number> = {
    calm: 0,
    joy: 0,
    neutral: 0,
    tired: 0,
    anxious: 0,
    heavy: 0,
  };
  const tagMoodCounts: Record<string, Partial<Record<MoodId, number>>> = {};

  for (const entry of monthEntries) {
    counts[entry.mood] = (counts[entry.mood] ?? 0) + 1;
    for (const tag of entry.tags) {
      const current = tagMoodCounts[tag] ?? {};
      tagMoodCounts[tag] = {
        ...current,
        [entry.mood]: (current[entry.mood] ?? 0) + 1,
      };
    }
  }

  const distribution = MOODS.map((m) => ({
    mood: m.id,
    count: counts[m.id],
    pct: totalLogged > 0 ? Math.round((counts[m.id] / totalLogged) * 100) : 0,
  }));

  let topMood: MoodId | null = null;
  let topCount = 0;
  if (totalLogged > 0) {
    for (const item of distribution) {
      if (item.count > topCount) {
        topCount = item.count;
        topMood = item.mood;
      }
    }
  }

  const tagPatterns = Object.keys(tagMoodCounts)
    .map((tag) => {
      const map = tagMoodCounts[tag];
      const moodKeys = Object.keys(map) as MoodId[];
      const count = moodKeys.reduce((sum, id) => sum + (map[id] ?? 0), 0);
      const dominantMood = moodKeys.reduce((best, id) =>
        (map[id] ?? 0) > (map[best] ?? 0) ? id : best
      );
      return { tag, count, dominantMood };
    })
    .sort((a, b) => b.count - a.count)
    .slice(0, 3);

  return {
    totalLogged,
    topMood,
    topMoodPct:
      topMood !== null && totalLogged > 0
        ? Math.round((counts[topMood] / totalLogged) * 100)
        : 0,
    distribution,
    tagPatterns,
  };
}

export function searchMoodEntries(
  entries: Readonly<Record<string, MoodEntry>>,
  rawQuery: string
): readonly MoodSearchResult[] {
  const trimmed = rawQuery.trim();
  if (!trimmed) return [];

  const q = trimmed.replace(/^#+/, "").trim().toLowerCase();
  if (!q) return [];

  return Object.keys(entries)
    .filter((dateKey) => {
      const entry = entries[dateKey];
      const moodLabel = MOOD_MAP[entry.mood].label.toLowerCase();
      if (moodLabel.includes(q)) return true;
      if (entry.memo.toLowerCase().includes(q)) return true;
      if (entry.goodThing.toLowerCase().includes(q)) return true;
      return entry.tags.some((t) => t.toLowerCase().includes(q));
    })
    .sort((a, b) => (a < b ? 1 : a > b ? -1 : 0))
    .map((dateKey) => ({ dateKey, entry: entries[dateKey] }));
}
