import { parsePersistedData, serializePersistedData } from "../../domain/validation";
import type { PersistedDataV1 } from "../../domain/types";
import type { AppStorageRepository, KeyValueStorageLike } from "./types";

export const STORAGE_KEY = "maumgyeol:data:v1";

function sanitizeForStorage(data: PersistedDataV1): PersistedDataV1 {
  return {
    ...data,
    cycle: {
      ...data.cycle,
      peekOpen: false,
      insightsCycleOpen: false,
    },
  };
}

export function createAsyncStorageRepository(
  storage: KeyValueStorageLike
): AppStorageRepository {
  return {
    engineName: "async-storage",
    engineLabel: "로컬 저장소 (Web)",

    async load(): Promise<PersistedDataV1 | null> {
      try {
        const raw = await storage.getItem(STORAGE_KEY);
        if (!raw) return null;
        const parsed = parsePersistedData(raw);
        if (!parsed.ok) return null;
        return sanitizeForStorage(parsed.data);
      } catch {
        return null;
      }
    },

    async save(data: PersistedDataV1): Promise<void> {
      const serialized = serializePersistedData(sanitizeForStorage(data));
      await storage.setItem(STORAGE_KEY, serialized);
    },

    async clear(): Promise<void> {
      await storage.removeItem(STORAGE_KEY);
    },
  };
}
