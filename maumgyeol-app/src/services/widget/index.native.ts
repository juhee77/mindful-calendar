import AsyncStorage from "@react-native-async-storage/async-storage";
import React from "react";
import { Platform } from "react-native";
import {
  ANDROID_WIDGET_NAME,
  WIDGET_APP_GROUP,
  WIDGET_STORAGE_KEY,
} from "../../domain/widget";
import type { WidgetSnapshot } from "../../domain/types";

export async function syncWidgetSnapshot(snapshot: WidgetSnapshot): Promise<void> {
  const payload = JSON.stringify(snapshot);
  try {
    await AsyncStorage.setItem(WIDGET_STORAGE_KEY, payload);
  } catch {
    // Non-fatal: widget mirror is best-effort
  }

  if (Platform.OS === "ios") {
    try {
      // Dynamic require so Expo Go (without native target module) never crashes
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { ExtensionStorage } = require("@bacons/apple-targets") as {
        ExtensionStorage: {
          new (appGroup: string): { set: (key: string, value: string) => void };
          reloadWidget: (name?: string) => void;
        };
      };
      const storage = new ExtensionStorage(WIDGET_APP_GROUP);
      storage.set(WIDGET_STORAGE_KEY, payload);
      ExtensionStorage.reloadWidget();
    } catch {
      // Expected in Expo Go before `npx expo prebuild`
    }
    return;
  }

  if (Platform.OS === "android") {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { requestWidgetUpdate } = require("react-native-android-widget") as {
        requestWidgetUpdate: (opts: {
          widgetName: string;
          renderWidget: () => React.ReactElement;
        }) => Promise<void>;
      };
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { MaumgyeolAndroidWidget } = require("./MaumgyeolAndroidWidget.android") as {
        MaumgyeolAndroidWidget: React.ComponentType<{ snapshot: WidgetSnapshot }>;
      };
      await requestWidgetUpdate({
        widgetName: ANDROID_WIDGET_NAME,
        renderWidget: () =>
          React.createElement(MaumgyeolAndroidWidget, { snapshot }),
      });
    } catch {
      // Expected in Expo Go before `npx expo prebuild`
    }
  }
}
