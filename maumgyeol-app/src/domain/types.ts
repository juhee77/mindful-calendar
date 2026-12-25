export type MoodId =
  | "calm"
  | "joy"
  | "neutral"
  | "tired"
  | "anxious"
  | "heavy";

export type ComfortType = "taste" | "moment";
export type ComfortFilter = "all" | "taste" | "moment" | "fav";
export type ThemeMode = "light" | "dark";
export type FontPreset = "pretendard" | "gowun" | "system";
export type AppTab = "calendar" | "comforts" | "insights" | "settings";
export type CalendarView = "month" | "year";

export interface MoodDefinition {
  readonly id: MoodId;
  readonly label: string;
  readonly hex: string;
  readonly ritualTitle: string;
  readonly ritualMessage: string;
  /** CSS-style organic silhouette percentages [tl, tr, br, bl] for pebble SVG path */
  readonly shapeVariant: 0 | 1 | 2 | 3 | 4 | 5;
}

export interface MoodEntry {
  readonly mood: MoodId;
  readonly tags: readonly string[];
  readonly goodThing: string;
  readonly memo: string;
  readonly updatedAt: string;
}

export interface MoodDraft {
  readonly mood: MoodId;
  readonly tags: readonly string[];
  readonly goodThing: string;
  readonly syncComfort: boolean;
  readonly memo: string;
  readonly isPeriodStart: boolean;
}

export interface ComfortItem {
  readonly id: string;
  readonly type: ComfortType;
  readonly text: string;
  readonly date: string;
  readonly favorite: boolean;
}

export interface CycleSettings {
  readonly enabled: boolean;
  readonly peekOpen: boolean;
  readonly insightsCycleOpen: boolean;
  readonly loggedStarts: readonly string[];
  readonly cycleLength: number;
  readonly periodLength: number;
  readonly onboardingCompleted: boolean;
}

export interface AppSettings {
  readonly theme: ThemeMode;
  readonly reminderEnabled: boolean;
  readonly reminderTime: string;
  readonly biometricEnabled: boolean;
  readonly customTags?: readonly string[];
  readonly fontPreset?: FontPreset;
}

export interface PersistedDataV1 {
  readonly schemaVersion: 1;
  readonly entries: Readonly<Record<string, MoodEntry>>;
  readonly comforts: readonly ComfortItem[];
  readonly cycle: CycleSettings;
  readonly settings: AppSettings;
}

export type CycleDayKind =
  | "period"
  | "predicted"
  | "ovulation"
  | "fertile"
  | "none";

export interface CycleDayStatus {
  readonly kind: CycleDayKind;
  readonly label: string;
  readonly dayNumber?: number;
}

export interface CycleSchedule {
  readonly enabled: boolean;
  readonly latestStart: string;
  readonly periodDays: Readonly<Record<string, number>>;
  readonly predictedPeriodDays: Readonly<Record<string, number>>;
  readonly ovulationDays: Readonly<Record<string, boolean>>;
  readonly fertileDays: Readonly<Record<string, boolean>>;
  readonly cycleDay: number;
  readonly nextPeriodStart: string;
  readonly nextPeriodEnd: string;
  readonly daysUntilNextPeriod: number;
  readonly currentOvulation: string;
  readonly fertileStart: string;
  readonly fertileEnd: string;
}

export interface MonthlyInsights {
  readonly totalLogged: number;
  readonly topMood: MoodId | null;
  readonly topMoodPct: number;
  readonly distribution: readonly {
    readonly mood: MoodId;
    readonly count: number;
    readonly pct: number;
  }[];
  readonly tagPatterns: readonly {
    readonly tag: string;
    readonly count: number;
    readonly dominantMood: MoodId;
  }[];
}

export interface MoodSearchResult {
  readonly dateKey: string;
  readonly entry: MoodEntry;
}

export interface WidgetMoodQuickAction {
  readonly id: MoodId;
  readonly label: string;
  readonly hex: string;
  readonly deepLink: string;
}

export interface WidgetSnapshot {
  readonly dateKey: string;
  readonly todayMood: MoodId | null;
  readonly todayMoodLabel: string | null;
  readonly todayMoodHex: string | null;
  readonly todayMemo: string;
  readonly streakDays: number;
  readonly monthlyCount: number;
  readonly quickMoods: readonly WidgetMoodQuickAction[];
}

export interface CheckinDeepLink {
  readonly action: "checkin";
  readonly mood?: MoodId;
}
