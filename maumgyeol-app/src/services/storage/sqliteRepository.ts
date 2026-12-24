import { isValidDateKey } from "../../domain/dateUtils";
import { VALID_MOOD_IDS } from "../../domain/moods";
import type {
  AppSettings,
  ComfortItem,
  CycleSettings,
  MoodEntry,
  MoodId,
  PersistedDataV1,
} from "../../domain/types";
import { SQLITE_SCHEMA_SQL } from "./sqliteSchema";
import type { AppStorageRepository, SqliteDbLike } from "./types";

interface MoodRow {
  date_key: string;
  mood: string;
  tags_json: string;
  good_thing: string;
  memo: string;
  updated_at: string;
}

interface ComfortRow {
  id: string;
  type: string;
  text: string;
  date_key: string;
  favorite: number;
  sort_order: number;
}

interface PeriodStartRow {
  date_key: string;
}

interface MetaRow {
  meta_key: string;
  value_json: string;
}

function safeJsonParse<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function createSqliteRepository(
  openDb: () => Promise<SqliteDbLike>
): AppStorageRepository {
  let dbPromise: Promise<SqliteDbLike> | null = null;
  let initialized = false;

  async function getDb(): Promise<SqliteDbLike> {
    if (!dbPromise) {
      dbPromise = openDb();
    }
    const db = await dbPromise;
    if (!initialized) {
      await db.execAsync(SQLITE_SCHEMA_SQL);
      initialized = true;
    }
    return db;
  }

  return {
    engineName: "sqlite",
    engineLabel: "SQLite (기기 로컬 DB)",

    async load(): Promise<PersistedDataV1 | null> {
      try {
        const db = await getDb();
        const metaRows = await db.getAllAsync<MetaRow>(
          "SELECT meta_key, value_json FROM app_meta"
        );
        if (metaRows.length === 0) {
          return null;
        }

        const metaMap = new Map(metaRows.map((r) => [r.meta_key, r.value_json]));
        const settingsRaw = metaMap.get("settings");
        const cycleRaw = metaMap.get("cycle");
        if (!settingsRaw || !cycleRaw) {
          return null;
        }

        const settings = safeJsonParse<AppSettings | null>(settingsRaw, null);
        const cycleMeta = safeJsonParse<
          Omit<CycleSettings, "loggedStarts" | "peekOpen" | "insightsCycleOpen"> | null
        >(cycleRaw, null);
        if (!settings || !cycleMeta) {
          return null;
        }

        const moodRows = await db.getAllAsync<MoodRow>(
          "SELECT date_key, mood, tags_json, good_thing, memo, updated_at FROM mood_entries"
        );
        const entries: Record<string, MoodEntry> = {};
        for (const row of moodRows) {
          if (!isValidDateKey(row.date_key) || !VALID_MOOD_IDS.has(row.mood)) {
            continue;
          }
          const parsedTags = safeJsonParse<unknown>(row.tags_json, []);
          const tags = Array.isArray(parsedTags)
            ? parsedTags.filter((t): t is string => typeof t === "string")
            : [];
          entries[row.date_key] = {
            mood: row.mood as MoodId,
            tags,
            goodThing: row.good_thing ?? "",
            memo: row.memo ?? "",
            updatedAt: row.updated_at ?? "",
          };
        }

        const comfortRows = await db.getAllAsync<ComfortRow>(
          "SELECT id, type, text, date_key, favorite, sort_order FROM comfort_items ORDER BY sort_order ASC"
        );
        const comforts: ComfortItem[] = comfortRows
          .filter((r) => r.type === "taste" || r.type === "moment")
          .map((r) => ({
            id: r.id,
            type: r.type as "taste" | "moment",
            text: r.text,
            date: r.date_key ?? "",
            favorite: Number(r.favorite) === 1,
          }));

        const startRows = await db.getAllAsync<PeriodStartRow>(
          "SELECT date_key FROM period_starts ORDER BY date_key ASC"
        );
        const loggedStarts = startRows
          .map((r) => r.date_key)
          .filter(isValidDateKey);

        return {
          schemaVersion: 1,
          entries,
          comforts,
          cycle: {
            enabled: Boolean(cycleMeta.enabled),
            // Privacy guard: session-only toggles always start hidden
            peekOpen: false,
            insightsCycleOpen: false,
            loggedStarts,
            cycleLength: Number(cycleMeta.cycleLength) || 28,
            periodLength: Number(cycleMeta.periodLength) || 5,
            onboardingCompleted: Boolean(cycleMeta.onboardingCompleted),
          },
          settings: {
            theme: settings.theme === "dark" ? "dark" : "light",
            reminderEnabled: Boolean(settings.reminderEnabled),
            reminderTime: String(settings.reminderTime || "오후 9:30"),
            biometricEnabled: Boolean(settings.biometricEnabled),
          },
        };
      } catch {
        return null;
      }
    },

    async save(data: PersistedDataV1): Promise<void> {
      const db = await getDb();
      const sanitizedCycleMeta = {
        enabled: data.cycle.enabled,
        cycleLength: data.cycle.cycleLength,
        periodLength: data.cycle.periodLength,
        onboardingCompleted: data.cycle.onboardingCompleted,
      };

      await db.withTransactionAsync(async () => {
        await db.runAsync("DELETE FROM mood_entries");
        for (const [dateKey, entry] of Object.entries(data.entries)) {
          await db.runAsync(
            "INSERT OR REPLACE INTO mood_entries (date_key, mood, tags_json, good_thing, memo, updated_at) VALUES (?, ?, ?, ?, ?, ?)",
            [
              dateKey,
              entry.mood,
              JSON.stringify(entry.tags),
              entry.goodThing,
              entry.memo,
              entry.updatedAt,
            ]
          );
        }

        await db.runAsync("DELETE FROM comfort_items");
        for (let i = 0; i < data.comforts.length; i++) {
          const item = data.comforts[i];
          await db.runAsync(
            "INSERT OR REPLACE INTO comfort_items (id, type, text, date_key, favorite, sort_order) VALUES (?, ?, ?, ?, ?, ?)",
            [item.id, item.type, item.text, item.date, item.favorite ? 1 : 0, i]
          );
        }

        await db.runAsync("DELETE FROM period_starts");
        for (const dateKey of data.cycle.loggedStarts) {
          await db.runAsync(
            "INSERT OR REPLACE INTO period_starts (date_key) VALUES (?)",
            [dateKey]
          );
        }

        await db.runAsync(
          "INSERT OR REPLACE INTO app_meta (meta_key, value_json) VALUES (?, ?)",
          ["settings", JSON.stringify(data.settings)]
        );
        await db.runAsync(
          "INSERT OR REPLACE INTO app_meta (meta_key, value_json) VALUES (?, ?)",
          ["cycle", JSON.stringify(sanitizedCycleMeta)]
        );
        await db.runAsync(
          "INSERT OR REPLACE INTO app_meta (meta_key, value_json) VALUES (?, ?)",
          ["schema_version", JSON.stringify(1)]
        );
      });
    },

    async clear(): Promise<void> {
      const db = await getDb();
      await db.withTransactionAsync(async () => {
        await db.runAsync("DELETE FROM mood_entries");
        await db.runAsync("DELETE FROM comfort_items");
        await db.runAsync("DELETE FROM period_starts");
        await db.runAsync("DELETE FROM app_meta");
      });
    },
  };
}
