import AsyncStorage from "@react-native-async-storage/async-storage";
import type { PersistedDataV1 } from "../../domain/types";
import {
  createAsyncStorageRepository,
  STORAGE_KEY,
} from "./asyncStorageRepository";

const webRepo = createAsyncStorageRepository(AsyncStorage);

export { STORAGE_KEY };

export function getStorageEngineLabel(): string {
  return webRepo.engineLabel;
}

export async function loadAppData(): Promise<PersistedDataV1 | null> {
  return webRepo.load();
}

export async function saveAppData(data: PersistedDataV1): Promise<void> {
  await webRepo.save(data);
}

export async function clearAppData(): Promise<void> {
  await webRepo.clear();
}
