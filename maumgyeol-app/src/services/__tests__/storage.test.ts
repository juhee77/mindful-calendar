import { describe, expect, it } from "vitest";
import {
  createAsyncStorageRepository,
  STORAGE_KEY,
} from "../storage/asyncStorageRepository";
import type { KeyValueStorageLike } from "../storage/types";
import type { PersistedDataV1 } from "../../domain/types";

function createMemoryStorage(): KeyValueStorageLike & { map: Map<string, string> } {
  const map = new Map<string, string>();
  return {
    map,
    async getItem(key: string) {
      return map.get(key) ?? null;
    },
    async setItem(key: string, value: string) {
      map.set(key, value);
    },
    async removeItem(key: string) {
      map.delete(key);
    },
  };
}

const VALID_DATA: PersistedDataV1 = {
  schemaVersion: 1,
  entries: {},
  comforts: [],
  cycle: {
    enabled: false,
    peekOpen: false,
    insightsCycleOpen: false,
    loggedStarts: [],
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

describe("asyncStorageRepository", () => {
  it("returns null when storage is empty", async () => {
    const storage = createMemoryStorage();
    const repo = createAsyncStorageRepository(storage);
    expect(await repo.load()).toBeNull();
  });

  it("saves and loads valid persisted data with privacy flags reset", async () => {
    const storage = createMemoryStorage();
    const repo = createAsyncStorageRepository(storage);
    await repo.save({
      ...VALID_DATA,
      cycle: { ...VALID_DATA.cycle, peekOpen: true, insightsCycleOpen: true },
    });
    expect(storage.map.has(STORAGE_KEY)).toBe(true);
    const loaded = await repo.load();
    expect(loaded).toEqual(VALID_DATA);
    expect(loaded?.cycle.peekOpen).toBe(false);
    expect(loaded?.cycle.insightsCycleOpen).toBe(false);
  });

  it("returns null safely when stored JSON is corrupted", async () => {
    const storage = createMemoryStorage();
    storage.map.set(STORAGE_KEY, "{broken json");
    const repo = createAsyncStorageRepository(storage);
    expect(await repo.load()).toBeNull();
  });

  it("clears persisted data", async () => {
    const storage = createMemoryStorage();
    const repo = createAsyncStorageRepository(storage);
    await repo.save(VALID_DATA);
    await repo.clear();
    expect(await repo.load()).toBeNull();
  });
});
