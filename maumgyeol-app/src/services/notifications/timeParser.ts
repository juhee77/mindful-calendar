export interface ParsedReminderTime {
  readonly hour: number;
  readonly minute: number;
}

const REMINDER_TIME_RE = /^(오전|오후)\s+(\d{1,2}):(\d{2})$/;

export function parseReminderTime(label: string): ParsedReminderTime | null {
  const match = label.trim().match(REMINDER_TIME_RE);
  if (!match) return null;

  const period = match[1];
  const rawHour = Number(match[2]);
  const minute = Number(match[3]);

  if (!Number.isInteger(rawHour) || rawHour < 1 || rawHour > 12) return null;
  if (!Number.isInteger(minute) || minute < 0 || minute > 59) return null;

  let hour = rawHour % 12;
  if (period === "오후") {
    hour += 12;
  }

  return { hour, minute };
}
