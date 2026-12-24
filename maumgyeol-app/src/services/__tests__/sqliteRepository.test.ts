import { describe, expect, it } from "vitest";
import { loadWithMigration } from "../storage/migration";
import { createSqliteRepository } from "../storage/sqliteRepository";
import type { AppStorageRepository, SqliteDbLike } from "../storage/types";
import type { PersistedDataV1 } from "../../domain/types";

/** Lightweight in-memory SQLite mock modeling our 4 tables & transactions */
function createFakeSqliteDb(): SqliteDbLike & {
  moodEntries: Map<string, Record<string, string>>;
  comfortItems: Map<string, Record<string, string | number>>;
  periodStarts: Set<string>;
  appMeta: Map<string, string>;
  execCount: number;
  txCount: number;
} {
  const moodEntries = new Map<string, Record<string, string>>();
  const comfortItems = new Map<string, Record<string, string | number>>();
  const periodStarts = new Set<string>();
  const appMeta = new Map<string, string>();
  const state = { execCount: 0, txCount: 0 };

  return {
    moodEntries,
    comfortItems,
    periodStarts,
    appMeta,
    get execCount() {
      return state.execCount;
    },
    get txCount() {
      return state.txCount;
    },
    async execAsync() {
      state.execCount += 1;
    },
    async withTransactionAsync(task: () => Promise<void>) {
      state.txCount += 1;
      await task();
    },
    async runAsync(sql: string, params: readonly (string | number | null)[] = []) {
      const s = sql.trim().toUpperCase();
      if (s.startsWith("DELETE FROM MOOD_ENTRIES")) {
        moodEntries.clear();
      } else if (s.startsWith("DELETE FROM COMFORT_ITEMS")) {
        comfortItems.clear();
      } else if (s.startsWith("DELETE FROM PERIOD_STARTS")) {
        periodStarts.clear();
      } else if (s.startsWith("DELETE FROM APP_META")) {
        appMeta.clear();
      } else if (s.startsWith("INSERT OR REPLACE INTO MOOD_ENTRIES")) {
        moodEntries.set(String(params[0]), {
          date_key: String(params[0]),
          mood: String(params[1]),
          tags_json: String(params[2]),
          good_thing: String(params[3]),
          memo: String(params[4]),
          updated_at: String(params[5]),
        });
      } else if (s.startsWith("INSERT OR REPLACE INTO COMFORT_ITEMS")) {
        comfortItems.set(String(params[0]), {
          id: String(params[0]),
          type: String(params[1]),
          text: String(params[2]),
          date_key: String(params[3]),
          favorite: Number(params[4]),
          sort_order: Number(params[5]),
        });
      } else if (s.startsWith("INSERT OR REPLACE INTO PERIOD_STARTS")) {
        periodStarts.add(String(params[0]));
      } else if (s.startsWith("INSERT OR REPLACE INTO APP_META")) {
        appMeta.set(String(params[0]), String(params[1]));
      }
    },
    async getAllAsync<T>(sql: string): Promise<T[]> {
      const s = sql.trim().toUpperCase();
      if (s.includes("FROM MOOD_ENTRIES")) {
        return Array.from(moodEntries.values()) as unknown as T[];
      }
      if (s.includes("FROM COMFORT_ITEMS")) {
        return Array.from(comfortItems.values()).sort(
          (a, b) => Number(a.sort_order) - Number(b.sort_order)
        ) as unknown as T[];
      }
      if (s.includes("FROM PERIOD_STARTS")) {
        return Array.from(periodStarts)
          .sort()
          .map((d) => ({ date_key: d })) as unknown as T[];
      }
      if (s.includes("FROM APP_META")) {
        return Array.from(appMeta.entries()).map(([meta_key, value_json]) => ({
          meta_key,
          value_json,
        })) as unknown as T[];
      }
      return [];
    },
  };
}

const SAMPLE_DATA: PersistedDataV1 = {
  schemaVersion: 1,
  entries: {
    "2026-12-22": {
      mood: "calm",
      tags: ["휴식", "독서"],
      goodThing: "따뜻한 차",
      memo: "차분한 하루",
      updatedAt: "2026-12-22T12:00:00.000Z",
    },
  },
  comforts: [
    { id: "c1", type: "taste", text: "루이보스 차", date: "", favorite: true },
    { id: "c2", type: "moment", text: "노을 보기", date: "2026-12-22", favorite: false },
  ],
  cycle: {
    enabled: true,
    peekOpen: true, // Should always hydrate back as false for privacy
    insightsCycleOpen: true, // Should always hydrate back as false
    loggedStarts: ["2026-12-02"],
    cycleLength: 28,
    periodLength: 5,
    onboardingCompleted: true,
  },
  settings: {
    theme: "dark",
    reminderEnabled: true,
    reminderTime: "오후 10:00",
    biometricEnabled: true,
  },
};

describe("sqliteRepository", () => {
  it("returns null when database has no app_meta yet", async () => {
    const db = createFakeSqliteDb();
    const repo = createSqliteRepository(async () => db);
    expect(await repo.load()).toBeNull();
    expect(db.execCount).toBe(1);
  });

  it("saves and loads all relational tables inside a transaction with privacy flags reset", async () => {
    const db = createFakeSqliteDb();
    const repo = createSqliteRepository(async () => db);
    await repo.save(SAMPLE_DATA);

    expect(db.txCount).toBe(1);
    expect(db.moodEntries.size).toBe(1);
    expect(db.comfortItems.size).toBe(2);
    expect(db.periodStarts.has("2026-12-02")).toBe(true);

    const loaded = await repo.load();
    expect(loaded).not.toBeNull();
    expect(loaded?.entries).toEqual(SAMPLE_DATA.entries);
    expect(loaded?.comforts).toEqual(SAMPLE_DATA.comforts);
    expect(loaded?.cycle.loggedStarts).toEqual(["2026-12-02"]);
    // Privacy invariant: session-only peek/drawer flags never persist open
    expect(loaded?.cycle.peekOpen).toBe(false);
    expect(loaded?.cycle.insightsCycleOpen).toBe(false);
    expect(loaded?.settings).toEqual(SAMPLE_DATA.settings);
  });

  it("clears all tables cleanly", async () => {
    const db = createFakeSqliteDb();
    const repo = createSqliteRepository(async () => db);
    await repo.save(SAMPLE_DATA);
    await repo.clear();
    expect(await repo.load()).toBeNull();
    expect(db.moodEntries.size).toBe(0);
    expect(db.comfortItems.size).toBe(0);
  });

  it("migrates legacy AsyncStorage data into SQLite automatically once", async () => {
    const db = createFakeSqliteDb();
    const primary = createSqliteRepository(async () => db);

    let legacyData: PersistedDataV1 | null = SAMPLE_DATA;
    const legacy: AppStorageRepository = {
      engineName: "async-storage",
      engineLabel: "Legacy",
      async load() {
        return legacyData;
      },
      async save(d) {
        legacyData = d;
      },
      async clear() {
        legacyData = null;
      },
    };

    const migrated = await loadWithMigration(primary, legacy);
    expect(migrated?.entries).toEqual(SAMPLE_DATA.entries);
    expect(migrated?.cycle.peekOpen).toBe(false);
    expect(db.moodEntries.size).toBe(1);

    // Subsequent load reads straight from SQLite even if legacy is cleared
    legacyData = null;
    const again = await loadWithMigration(primary, legacy);
    expect(again?.comforts).toEqual(SAMPLE_DATA.comforts);
  });

  it("returns null gracefully if both SQLite and legacy are empty", async () => {
    const db = createFakeSqliteDb();
    const primary = createSqliteRepository(async () => db);
    const legacy: AppStorageRepository = {
      engineName: "async-storage",
      engineLabel: "Legacy",
      async load() {
        return null;
      },
      async save() {},
      async clear() {},
    };
    expect(await loadWithMigration(primary, legacy)).toBeNull();
  });
});
