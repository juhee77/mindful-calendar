import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SQLite from "expo-sqlite";
import type { PersistedDataV1 } from "../../domain/types";
import {
  createAsyncStorageRepository,
  STORAGE_KEY,
} from "./asyncStorageRepository";
import { loadWithMigration } from "./migration";
import { createSqliteRepository } from "./sqliteRepository";
import { SQLITE_DB_NAME } from "./sqliteSchema";

const legacyAsyncRepo = createAsyncStorageRepository(AsyncStorage);

const sqliteRepo = createSqliteRepository(async () => {
  const db = await SQLite.openDatabaseAsync(SQLITE_DB_NAME);
  return {
    execAsync: (sql) => db.execAsync(sql),
    runAsync: (sql, params) => db.runAsync(sql, params ? [...params] : []),
    getAllAsync: <T,>(sql: string, params?: readonly (string | number | null)[]) =>
      db.getAllAsync<T>(sql, params ? [...params] : []),
    withTransactionAsync: (task) => db.withTransactionAsync(task),
  };
});

export { STORAGE_KEY };

export function getStorageEngineLabel(): string {
  return sqliteRepo.engineLabel;
}

export async function loadAppData(): Promise<PersistedDataV1 | null> {
  try {
    return await loadWithMigration(sqliteRepo, legacyAsyncRepo);
  } catch {
    return legacyAsyncRepo.load();
  }
}

export async function saveAppData(data: PersistedDataV1): Promise<void> {
  await sqliteRepo.save(data);
}

export async function clearAppData(): Promise<void> {
  await sqliteRepo.clear();
  await legacyAsyncRepo.clear().catch(() => {});
}
