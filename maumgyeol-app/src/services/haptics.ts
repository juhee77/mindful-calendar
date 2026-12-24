import { Platform } from "react-native";
import * as Haptics from "expo-haptics";

export async function triggerSelectionHaptic(): Promise<void> {
  if (Platform.OS === "web") return;
  try {
    await Haptics.selectionAsync();
  } catch {
    // Haptics unavailable on simulator or unsupported hardware
  }
}

export async function triggerSuccessHaptic(): Promise<void> {
  if (Platform.OS === "web") return;
  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  } catch {
    // Ignore unsupported hardware error
  }
}
