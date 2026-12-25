import { isValidDateKey } from "./dateUtils";
import { VALID_MOOD_IDS } from "./moods";
import type {
  AppSettings,
  ComfortItem,
  CycleSettings,
  FontPreset,
  MoodEntry,
  MoodId,
  PersistedDataV1,
} from "./types";

const VALID_FONT_PRESETS: ReadonlySet<string> = new Set([
  "pretendard",
  "gowun",
  "system",
]);

export const MAX_MEMO_LENGTH = 80;
export const MAX_GOOD_THING_LENGTH = 60;
export const MAX_COMFORT_LENGTH = 60;
export const MAX_TAG_LENGTH = 14;
export const MAX_CUSTOM_TAGS = 20;

export type ValidationResult<T> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: string };

export function validateMemo(raw: string): ValidationResult<string> {
  const trimmed = raw.trim();
  if (trimmed.length > MAX_MEMO_LENGTH) {
    return {
      ok: false,
      error: `한 줄 메모는 최대 ${MAX_MEMO_LENGTH}자까지 입력할 수 있어요.`,
    };
  }
  return { ok: true, value: trimmed };
}

export function validateGoodThing(raw: string): ValidationResult<string> {
  const trimmed = raw.trim();
  if (trimmed.length > MAX_GOOD_THING_LENGTH) {
    return {
      ok: false,
      error: `최대 ${MAX_GOOD_THING_LENGTH}자까지 입력할 수 있어요.`,
    };
  }
  return { ok: true, value: trimmed };
}

export function validateComfortText(raw: string): ValidationResult<string> {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, error: "짧게라도 내용을 입력해 주세요." };
  }
  if (trimmed.length > MAX_COMFORT_LENGTH) {
    return {
      ok: false,
      error: `최대 ${MAX_COMFORT_LENGTH}자까지 입력할 수 있어요.`,
    };
  }
  return { ok: true, value: trimmed };
}

export function validateTagName(
  raw: string,
  existingTags: readonly string[]
): ValidationResult<string> {
  const cleaned = raw.trim().replace(/^#+/, "").trim();
  if (!cleaned) {
    return { ok: false, error: "태그 이름을 입력해 주세요." };
  }
  if (cleaned.length > MAX_TAG_LENGTH) {
    return {
      ok: false,
      error: `태그는 최대 ${MAX_TAG_LENGTH}자까지 입력할 수 있어요.`,
    };
  }
  if (existingTags.includes(cleaned)) {
    return { ok: false, error: "이미 있는 태그예요." };
  }
  return { ok: true, value: cleaned };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseEntry(raw: unknown): MoodEntry | null {
  if (!isRecord(raw)) return null;
  if (typeof raw.mood !== "string" || !VALID_MOOD_IDS.has(raw.mood)) return null;
  if (!Array.isArray(raw.tags) || !raw.tags.every((t) => typeof t === "string")) {
    return null;
  }
  if (typeof raw.goodThing !== "string" || typeof raw.memo !== "string") {
    return null;
  }
  return {
    mood: raw.mood as MoodId,
    tags: [...raw.tags],
    goodThing: raw.goodThing,
    memo: raw.memo,
    updatedAt: typeof raw.updatedAt === "string" ? raw.updatedAt : "",
  };
}

function parseComfort(raw: unknown): ComfortItem | null {
  if (!isRecord(raw)) return null;
  if (typeof raw.id !== "string" || typeof raw.text !== "string") return null;
  if (raw.type !== "taste" && raw.type !== "moment") return null;
  if (typeof raw.date !== "string" || typeof raw.favorite !== "boolean") return null;
  return {
    id: raw.id,
    type: raw.type,
    text: raw.text,
    date: raw.date,
    favorite: raw.favorite,
  };
}

function parseCycle(raw: unknown): CycleSettings | null {
  if (!isRecord(raw)) return null;
  if (
    typeof raw.enabled !== "boolean" ||
    typeof raw.peekOpen !== "boolean" ||
    typeof raw.insightsCycleOpen !== "boolean" ||
    typeof raw.cycleLength !== "number" ||
    typeof raw.periodLength !== "number" ||
    typeof raw.onboardingCompleted !== "boolean" ||
    !Array.isArray(raw.loggedStarts) ||
    !raw.loggedStarts.every((d) => typeof d === "string" && isValidDateKey(d))
  ) {
    return null;
  }
  return {
    enabled: raw.enabled,
    peekOpen: raw.peekOpen,
    insightsCycleOpen: raw.insightsCycleOpen,
    loggedStarts: [...raw.loggedStarts].sort(),
    cycleLength: raw.cycleLength,
    periodLength: raw.periodLength,
    onboardingCompleted: raw.onboardingCompleted,
  };
}

function parseSettings(raw: unknown): AppSettings | null {
  if (!isRecord(raw)) return null;
  if (
    (raw.theme !== "light" && raw.theme !== "dark") ||
    typeof raw.reminderEnabled !== "boolean" ||
    typeof raw.reminderTime !== "string" ||
    typeof raw.biometricEnabled !== "boolean"
  ) {
    return null;
  }

  let customTags: string[] | undefined;
  if (raw.customTags !== undefined) {
    if (
      !Array.isArray(raw.customTags) ||
      !raw.customTags.every((t) => typeof t === "string" && t.trim().length > 0)
    ) {
      return null;
    }
    customTags = raw.customTags.map((t) => t.trim());
  }

  let fontPreset: FontPreset | undefined;
  if (raw.fontPreset !== undefined) {
    if (typeof raw.fontPreset !== "string" || !VALID_FONT_PRESETS.has(raw.fontPreset)) {
      return null;
    }
    fontPreset = raw.fontPreset as FontPreset;
  }

  return {
    theme: raw.theme,
    reminderEnabled: raw.reminderEnabled,
    reminderTime: raw.reminderTime,
    biometricEnabled: raw.biometricEnabled,
    ...(customTags !== undefined ? { customTags } : {}),
    ...(fontPreset !== undefined ? { fontPreset } : {}),
  };
}

export function serializePersistedData(data: PersistedDataV1): string {
  return JSON.stringify(data, null, 2);
}

export function parsePersistedData(
  rawJson: string
): { readonly ok: true; readonly data: PersistedDataV1 } | { readonly ok: false; readonly error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: "JSON 형식이 올바르지 않아요." };
  }

  if (!isRecord(parsed) || parsed.schemaVersion !== 1) {
    return { ok: false, error: "지원하지 않는 데이터 형식이에요." };
  }
  if (!isRecord(parsed.entries) || !Array.isArray(parsed.comforts)) {
    return { ok: false, error: "필수 기록 항목이 누락되었어요." };
  }

  const entries: Record<string, MoodEntry> = {};
  for (const key of Object.keys(parsed.entries)) {
    if (!isValidDateKey(key)) {
      return { ok: false, error: `유효하지 않은 날짜 키: ${key}` };
    }
    const entry = parseEntry(parsed.entries[key]);
    if (!entry) {
      return { ok: false, error: `유효하지 않은 감정 기록: ${key}` };
    }
    entries[key] = entry;
  }

  const comforts: ComfortItem[] = [];
  for (const item of parsed.comforts) {
    const valid = parseComfort(item);
    if (!valid) {
      return { ok: false, error: "유효하지 않은 취향 항목이 있어요." };
    }
    comforts.push(valid);
  }

  const cycle = parseCycle(parsed.cycle);
  const settings = parseSettings(parsed.settings);
  if (!cycle || !settings) {
    return { ok: false, error: "설정 항목이 올바르지 않아요." };
  }

  return {
    ok: true,
    data: {
      schemaVersion: 1,
      entries,
      comforts,
      cycle,
      settings,
    },
  };
}
