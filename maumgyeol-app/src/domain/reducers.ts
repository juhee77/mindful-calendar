import { clampCycleLength, clampPeriodLength, toggleLoggedStart } from "./cycle";
import { DEFAULT_TAGS } from "./moods";
import { MAX_CUSTOM_TAGS, validateTagName } from "./validation";
import type {
  AppSettings,
  ComfortItem,
  ComfortType,
  MoodDraft,
  PersistedDataV1,
} from "./types";

export function upsertMoodEntry(
  state: PersistedDataV1,
  dateKey: string,
  draft: MoodDraft,
  nowIso: string,
  newComfortId: string
): PersistedDataV1 {
  const memo = draft.memo.trim();
  const goodThing = draft.goodThing.trim();

  const nextEntries = {
    ...state.entries,
    [dateKey]: {
      mood: draft.mood,
      tags: [...draft.tags],
      goodThing,
      memo,
      updatedAt: nowIso,
    },
  };

  let nextComforts = state.comforts;
  if (goodThing && draft.syncComfort) {
    const exists = state.comforts.some((c) => c.text.trim() === goodThing);
    if (!exists) {
      const added: ComfortItem = {
        id: newComfortId,
        type: "moment",
        text: goodThing,
        date: dateKey,
        favorite: false,
      };
      nextComforts = [added, ...state.comforts];
    }
  }

  let nextLoggedStarts = state.cycle.loggedStarts;
  if (state.cycle.enabled) {
    const currentlyStart = state.cycle.loggedStarts.includes(dateKey);
    if (draft.isPeriodStart && !currentlyStart) {
      nextLoggedStarts = [...state.cycle.loggedStarts, dateKey].sort();
    } else if (!draft.isPeriodStart && currentlyStart) {
      nextLoggedStarts = state.cycle.loggedStarts.filter((d) => d !== dateKey);
    }
  }

  return {
    ...state,
    entries: nextEntries,
    comforts: nextComforts,
    cycle: {
      ...state.cycle,
      loggedStarts: nextLoggedStarts,
    },
  };
}

export function deleteMoodEntry(
  state: PersistedDataV1,
  dateKey: string
): PersistedDataV1 {
  const { [dateKey]: _removed, ...rest } = state.entries;
  return {
    ...state,
    entries: rest,
  };
}

export function addComfortItem(
  state: PersistedDataV1,
  type: ComfortType,
  rawText: string,
  todayKey: string,
  id: string
): PersistedDataV1 {
  const text = rawText.trim();
  if (!text) return state;
  const item: ComfortItem = {
    id,
    type,
    text,
    date: type === "moment" ? todayKey : "",
    favorite: false,
  };
  return {
    ...state,
    comforts: [item, ...state.comforts],
  };
}

export function toggleComfortFavorite(
  state: PersistedDataV1,
  id: string
): PersistedDataV1 {
  return {
    ...state,
    comforts: state.comforts.map((item) =>
      item.id === id ? { ...item, favorite: !item.favorite } : item
    ),
  };
}

export function deleteComfortItem(
  state: PersistedDataV1,
  id: string
): PersistedDataV1 {
  return {
    ...state,
    comforts: state.comforts.filter((item) => item.id !== id),
  };
}

export function saveCycleConfig(
  state: PersistedDataV1,
  input: { lastStart: string; cycleLength: number; periodLength: number }
): PersistedDataV1 {
  const withoutDuplicate = state.cycle.loggedStarts.filter(
    (d) => d !== input.lastStart
  );
  const nextStarts = [...withoutDuplicate, input.lastStart].sort();
  return {
    ...state,
    cycle: {
      ...state.cycle,
      enabled: true,
      peekOpen: true,
      onboardingCompleted: true,
      loggedStarts: nextStarts,
      cycleLength: clampCycleLength(input.cycleLength),
      periodLength: clampPeriodLength(input.periodLength),
    },
  };
}

export function declineCycleOnboarding(
  state: PersistedDataV1
): PersistedDataV1 {
  return {
    ...state,
    cycle: {
      ...state.cycle,
      enabled: false,
      peekOpen: false,
      insightsCycleOpen: false,
      onboardingCompleted: true,
    },
  };
}

export function setCycleEnabled(
  state: PersistedDataV1,
  enabled: boolean
): PersistedDataV1 {
  return {
    ...state,
    cycle: {
      ...state.cycle,
      enabled,
      peekOpen: false,
      insightsCycleOpen: enabled ? state.cycle.insightsCycleOpen : false,
    },
  };
}

export function toggleCyclePeek(state: PersistedDataV1): PersistedDataV1 {
  return {
    ...state,
    cycle: {
      ...state.cycle,
      peekOpen: !state.cycle.peekOpen,
    },
  };
}

export function toggleInsightsCycleDrawer(
  state: PersistedDataV1
): PersistedDataV1 {
  return {
    ...state,
    cycle: {
      ...state.cycle,
      insightsCycleOpen: !state.cycle.insightsCycleOpen,
    },
  };
}

export function togglePeriodStartDate(
  state: PersistedDataV1,
  dateKey: string
): PersistedDataV1 {
  return {
    ...state,
    cycle: {
      ...state.cycle,
      enabled: true,
      loggedStarts: toggleLoggedStart(state.cycle.loggedStarts, dateKey),
    },
  };
}

export function updateSettings(
  state: PersistedDataV1,
  patch: Partial<AppSettings>
): PersistedDataV1 {
  return {
    ...state,
    settings: {
      ...state.settings,
      ...patch,
    },
  };
}

export function addCustomTag(
  state: PersistedDataV1,
  rawTag: string
): PersistedDataV1 {
  const existingCustom = state.settings.customTags ?? [];
  if (existingCustom.length >= MAX_CUSTOM_TAGS) {
    return state;
  }
  const allTags = [...DEFAULT_TAGS, ...existingCustom];
  const validated = validateTagName(rawTag, allTags);
  if (!validated.ok) {
    return state;
  }
  return {
    ...state,
    settings: {
      ...state.settings,
      customTags: [...existingCustom, validated.value],
    },
  };
}

export function removeCustomTag(
  state: PersistedDataV1,
  tag: string
): PersistedDataV1 {
  const existingCustom = state.settings.customTags ?? [];
  if (!existingCustom.includes(tag)) {
    return state;
  }
  return {
    ...state,
    settings: {
      ...state.settings,
      customTags: existingCustom.filter((t) => t !== tag),
    },
  };
}
