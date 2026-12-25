import { WIDGET_STORAGE_KEY } from "../../domain/widget";
import type { WidgetSnapshot } from "../../domain/types";

export async function syncWidgetSnapshot(snapshot: WidgetSnapshot): Promise<void> {
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(WIDGET_STORAGE_KEY, JSON.stringify(snapshot));
    }
  } catch {
    // Ignore storage quota or private-mode errors on Web
  }
}
