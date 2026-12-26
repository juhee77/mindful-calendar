import { formatDateKey, getDaysInMonth, pad2 } from "./dateUtils";
import { MOOD_MAP, MOODS } from "./moods";
import type { MoodEntry, MoodId, ThemeMode } from "./types";

export interface MonthlyPosterDay {
  readonly day: number;
  readonly dateKey: string;
  readonly mood: MoodId | null;
  readonly hex: string | null;
}

export interface MonthlyPosterModel {
  readonly year: number;
  readonly month: number;
  readonly leadingBlanks: number;
  readonly days: readonly MonthlyPosterDay[];
  readonly totalLogged: number;
  readonly topMood: MoodId | null;
  readonly topMoodLabel: string | null;
  readonly topMoodPct: number;
  readonly moodCounts: readonly {
    readonly mood: MoodId;
    readonly label: string;
    readonly hex: string;
    readonly count: number;
  }[];
}

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"] as const;

export function buildMonthlyPosterModel(
  entries: Readonly<Record<string, MoodEntry>>,
  year: number,
  month: number
): MonthlyPosterModel {
  const firstDayOfWeek = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const daysInMonth = getDaysInMonth(year, month);
  const counts: Record<MoodId, number> = {
    calm: 0,
    joy: 0,
    neutral: 0,
    tired: 0,
    anxious: 0,
    heavy: 0,
  };

  const days: MonthlyPosterDay[] = [];
  let totalLogged = 0;

  for (let day = 1; day <= daysInMonth; day++) {
    const dateKey = formatDateKey(year, month, day);
    const entry = entries[dateKey];
    if (entry) {
      counts[entry.mood] += 1;
      totalLogged += 1;
      days.push({
        day,
        dateKey,
        mood: entry.mood,
        hex: MOOD_MAP[entry.mood].hex,
      });
    } else {
      days.push({ day, dateKey, mood: null, hex: null });
    }
  }

  let topMood: MoodId | null = null;
  let topCount = 0;
  for (const m of MOODS) {
    if (counts[m.id] > topCount) {
      topCount = counts[m.id];
      topMood = m.id;
    }
  }

  return {
    year,
    month,
    leadingBlanks: firstDayOfWeek,
    days,
    totalLogged,
    topMood,
    topMoodLabel: topMood ? MOOD_MAP[topMood].label : null,
    topMoodPct:
      topMood && totalLogged > 0
        ? Math.round((counts[topMood] / totalLogged) * 100)
        : 0,
    moodCounts: MOODS.map((m) => ({
      mood: m.id,
      label: m.label,
      hex: m.hex,
      count: counts[m.id],
    })),
  };
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function buildMonthlyPosterSvg(
  entries: Readonly<Record<string, MoodEntry>>,
  year: number,
  month: number,
  mode: ThemeMode
): string {
  const model = buildMonthlyPosterModel(entries, year, month);
  const isDark = mode === "dark";
  const bg = isDark ? "#171614" : "#FAF7F2";
  const card = isDark ? "#22201D" : "#FFFFFF";
  const border = isDark ? "#38342E" : "#E8E1D6";
  const primary = isDark ? "#86AB96" : "#5E7C6B";
  const primarySoft = isDark ? "#25332B" : "#E7EFEA";
  const ink = isDark ? "#F2EDE6" : "#2A2825";
  const secondary = isDark ? "#B5AEA4" : "#6D6860";
  const muted = isDark ? "#827B72" : "#9E978D";
  const emptyDot = isDark ? "#322F2B" : "#EFE9DF";

  const padX = 86;
  const gridLeft = padX + 44;
  const gridWidth = 1080 - gridLeft * 2;
  const colW = gridWidth / 7;
  const weekdayY = 398;
  const rowStartY = 468;
  const rowH = 112;

  const weekdaySvg = WEEKDAYS.map((w, idx) => {
    const cx = gridLeft + colW * idx + colW / 2;
    return `<text x="${cx.toFixed(1)}" y="${weekdayY}" text-anchor="middle" font-size="24" font-weight="600" fill="${muted}">${w}</text>`;
  }).join("");

  const daySvg = model.days
    .map((d, i) => {
      const slot = model.leadingBlanks + i;
      const col = slot % 7;
      const row = Math.floor(slot / 7);
      const cx = gridLeft + colW * col + colW / 2;
      const cy = rowStartY + row * rowH;
      const pebbleY = cy + 28;
      if (d.hex) {
        return (
          `<text x="${cx.toFixed(1)}" y="${(cy - 18).toFixed(1)}" text-anchor="middle" font-size="20" font-weight="600" fill="${secondary}">${d.day}</text>` +
          `<circle cx="${cx.toFixed(1)}" cy="${pebbleY.toFixed(1)}" r="29" fill="${d.hex}" />` +
          `<ellipse cx="${(cx - 8).toFixed(1)}" cy="${(pebbleY - 10).toFixed(1)}" rx="9" ry="5" fill="#FFFFFF" opacity="0.34" />`
        );
      }
      return (
        `<text x="${cx.toFixed(1)}" y="${(cy - 18).toFixed(1)}" text-anchor="middle" font-size="20" font-weight="500" fill="${muted}">${d.day}</text>` +
        `<circle cx="${cx.toFixed(1)}" cy="${pebbleY.toFixed(1)}" r="10" fill="${emptyDot}" />`
      );
    })
    .join("");

  const legendStartX = padX + 46;
  const legendStep = (1080 - legendStartX * 2) / 6;
  const legendSvg = model.moodCounts
    .map((m, idx) => {
      const x = legendStartX + legendStep * idx + legendStep / 2;
      return (
        `<circle cx="${x.toFixed(1)}" cy="1090" r="14" fill="${m.hex}" />` +
        `<text x="${x.toFixed(1)}" y="1132" text-anchor="middle" font-size="20" font-weight="600" fill="${secondary}">${escapeXml(m.label)} ${m.count}</text>`
      );
    })
    .join("");

  const headline = model.topMoodLabel
    ? `가장 많았던 마음 · ${model.topMoodLabel} (${model.topMoodPct}%)`
    : "오늘의 조약돌로 마음을 채워보세요";

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350">`,
    `<rect width="1080" height="1350" fill="${bg}" />`,
    `<circle cx="960" cy="140" r="170" fill="none" stroke="${primary}" stroke-opacity="0.14" stroke-width="3" />`,
    `<circle cx="960" cy="140" r="120" fill="none" stroke="${primary}" stroke-opacity="0.12" stroke-width="3" />`,
    `<g font-family="Pretendard, -apple-system, Apple SD Gothic Neo, Noto Sans KR, sans-serif">`,
    `<rect x="${padX}" y="94" width="142" height="44" rx="22" fill="${primarySoft}" />`,
    `<text x="${padX + 71}" y="124" text-anchor="middle" font-size="21" font-weight="700" fill="${primary}">마음결</text>`,
    `<text x="${padX}" y="220" font-size="64" font-weight="700" fill="${ink}">${year}년 ${month}월</text>`,
    `<text x="${padX}" y="274" font-size="28" font-weight="500" fill="${secondary}">${escapeXml(headline)}</text>`,
    `<rect x="${padX}" y="328" width="${1080 - padX * 2}" height="850" rx="40" fill="${card}" stroke="${border}" stroke-width="2" />`,
    weekdaySvg,
    daySvg,
    `<line x1="${padX + 54}" y1="1042" x2="${1080 - padX - 54}" y2="1042" stroke="${border}" stroke-width="2" stroke-dasharray="6 8" />`,
    legendSvg,
    `<text x="${padX}" y="1248" font-size="24" font-weight="600" fill="${primary}">총 ${model.totalLogged}일의 마음 기록</text>`,
    `<text x="${1080 - padX}" y="1248" text-anchor="end" font-size="22" font-weight="500" fill="${muted}">${year}.${pad2(month)} · maumgyeol</text>`,
    `</g>`,
    `</svg>`,
  ].join("");
}
