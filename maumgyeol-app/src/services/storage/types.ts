import type { PersistedDataV1 } from "../../domain/types";

export interface AppStorageRepository {
  readonly engineName: "sqlite" | "async-storage";
  readonly engineLabel: string;
  load(): Promise<PersistedDataV1 | null>;
  save(data: PersistedDataV1): Promise<void>;
  clear(): Promise<void>;
}

export interface SqliteDbLike {
  execAsync(sql: string): Promise<void>;
  runAsync(sql: string, params?: readonly (string | number | null)[]): Promise<unknown>;
  getAllAsync<T>(
    sql: string,
    params?: readonly (string | number | null)[]
  ): Promise<T[]>;
  withTransactionAsync(task: () => Promise<void>): Promise<void>;
}

export interface KeyValueStorageLike {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}
