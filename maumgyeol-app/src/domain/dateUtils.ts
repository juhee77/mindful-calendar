import { WEEKDAYS_KO } from "./moods";

const DATE_KEY_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const MS_PER_DAY = 86_400_000;

export function pad2(num: number): string {
  return num < 10 ? `0${num}` : String(num);
}

export function formatDateKey(year: number, month: number, day: number): string {
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

export function getTodayKey(date: Date = new Date()): string {
  return formatDateKey(date.getFullYear(), date.getMonth() + 1, date.getDate());
}

export function isValidDateKey(value: string): boolean {
  if (!DATE_KEY_REGEX.test(value)) return false;
  const { year, month, day } = parseDateKey(value);
  if (month < 1 || month > 12 || day < 1) return false;
  const maxDay = getDaysInMonth(year, month);
  return day <= maxDay;
}

export function parseDateKey(key: string): {
  year: number;
  month: number;
  day: number;
} {
  const [y, m, d] = key.split("-").map(Number);
  return { year: y, month: m, day: d };
}

export function getDaysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function getFirstWeekdayOfMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
}

function toUtcMs(dateKey: string): number {
  const { year, month, day } = parseDateKey(dateKey);
  return Date.UTC(year, month - 1, day);
}

function fromUtcMs(ms: number): string {
  const dt = new Date(ms);
  return formatDateKey(
    dt.getUTCFullYear(),
    dt.getUTCMonth() + 1,
    dt.getUTCDate()
  );
}

export function addDaysToKey(dateKey: string, deltaDays: number): string {
  return fromUtcMs(toUtcMs(dateKey) + deltaDays * MS_PER_DAY);
}

export function diffDays(fromKey: string, toKey: string): number {
  return Math.round((toUtcMs(toKey) - toUtcMs(fromKey)) / MS_PER_DAY);
}

export function formatKoreanDate(dateKey: string): string {
  if (!isValidDateKey(dateKey)) return dateKey;
  const { year, month, day } = parseDateKey(dateKey);
  const weekday = WEEKDAYS_KO[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
  return `${year}년 ${month}월 ${day}일 (${weekday})`;
}

export function formatMonthDay(dateKey: string): string {
  if (!dateKey || !isValidDateKey(dateKey)) return "-";
  const { month, day } = parseDateKey(dateKey);
  return `${pad2(month)}.${pad2(day)}`;
}

export function formatDotDate(dateKey: string): string {
  if (!dateKey) return "";
  return dateKey.replace(/-/g, ".");
}
