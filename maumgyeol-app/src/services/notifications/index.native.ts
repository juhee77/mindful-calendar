import * as Notifications from "expo-notifications";
import { parseReminderTime } from "./timeParser";

export type ReminderSyncResult = {
  readonly ok: boolean;
  readonly reason?: "unsupported" | "denied" | "invalid_time" | "error";
};

let handlerConfigured = false;

function ensureNotificationHandler(): void {
  if (handlerConfigured) return;
  handlerConfigured = true;
  try {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldPlaySound: false,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });
  } catch {
    // Ignore on environments where notification handler registration is unavailable
  }
}

export async function syncDailyReminder(
  enabled: boolean,
  reminderTime: string
): Promise<ReminderSyncResult> {
  try {
    ensureNotificationHandler();
    await Notifications.cancelAllScheduledNotificationsAsync();

    if (!enabled) {
      return { ok: true };
    }

    const parsed = parseReminderTime(reminderTime);
    if (!parsed) {
      return { ok: false, reason: "invalid_time" };
    }

    const current = await Notifications.getPermissionsAsync();
    let granted = current.granted;
    if (!granted) {
      const requested = await Notifications.requestPermissionsAsync();
      granted = requested.granted;
    }

    if (!granted) {
      return { ok: false, reason: "denied" };
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title: "마음결",
        body: "오늘 내 마음은 어떤 색이었나요? 3초 만에 조약돌을 남겨보세요.",
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: parsed.hour,
        minute: parsed.minute,
      },
    });

    return { ok: true };
  } catch {
    return { ok: false, reason: "error" };
  }
}
