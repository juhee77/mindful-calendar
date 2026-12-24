import type { PersistedDataV1 } from "../../domain/types";
import type { AppStorageRepository } from "./types";

/**
 * Loads persisted app data from the primary repository (SQLite on native).
 * If empty, checks legacy storage (AsyncStorage) and migrates automatically once.
 */
export async function loadWithMigration(
  primary: AppStorageRepository,
  legacy: AppStorageRepository
): Promise<PersistedDataV1 | null> {
  const existing = await primary.load();
  if (existing) {
    return existing;
  }
  const legacyData = await legacy.load();
  if (!legacyData) {
    return null;
  }
  await primary.save(legacyData);
  return primary.load();
}
