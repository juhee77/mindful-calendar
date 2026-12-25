import AsyncStorage from "@react-native-async-storage/async-storage";
import React from "react";
import type { WidgetTaskHandlerProps } from "react-native-android-widget";
import { createEmptyData } from "../../domain/seedData";
import { getTodayKey } from "../../domain/dateUtils";
import { buildWidgetSnapshot, WIDGET_STORAGE_KEY } from "../../domain/widget";
import type { WidgetSnapshot } from "../../domain/types";
import { MaumgyeolAndroidWidget } from "./MaumgyeolAndroidWidget.android";

async function readSnapshot(): Promise<WidgetSnapshot> {
  try {
    const raw = await AsyncStorage.getItem(WIDGET_STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as WidgetSnapshot;
    }
  } catch {
    // Fall back to empty snapshot
  }
  return buildWidgetSnapshot(createEmptyData(), getTodayKey());
}

export async function widgetTaskHandler(
  props: WidgetTaskHandlerProps
): Promise<void> {
  switch (props.widgetAction) {
    case "WIDGET_ADDED":
    case "WIDGET_UPDATE":
    case "WIDGET_RESIZED": {
      const snapshot = await readSnapshot();
      props.renderWidget(
        <MaumgyeolAndroidWidget snapshot={snapshot} />
      );
      break;
    }
    case "WIDGET_CLICK":
    case "WIDGET_DELETED":
    default:
      break;
  }
}
