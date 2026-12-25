export type ReminderSyncResult = {
  readonly ok: boolean;
  readonly reason?: "unsupported" | "denied" | "invalid_time" | "error";
};

export async function syncDailyReminder(
  _enabled: boolean,
  _reminderTime: string
): Promise<ReminderSyncResult> {
  return { ok: false, reason: "unsupported" };
}
