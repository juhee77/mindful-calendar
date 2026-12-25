import { registerRootComponent } from "expo";
import { Platform } from "react-native";

import App from "./App";

// Register Android home screen widget task handler safely (no-op in Expo Go, iOS, and Web)
if (Platform.OS === "android") {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { registerWidgetTaskHandler } = require("react-native-android-widget") as {
      registerWidgetTaskHandler: (handler: unknown) => void;
    };
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { widgetTaskHandler } = require("./src/services/widget/widgetTaskHandler.android") as {
      widgetTaskHandler: unknown;
    };
    registerWidgetTaskHandler(widgetTaskHandler);
  } catch {
    // Ignored when running inside Expo Go without native widget module
  }
}

registerRootComponent(App);
