import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AppState, Linking, Platform, type AppStateStatus } from "react-native";
import { computeCycleSchedule } from "../domain/cycle";
import { getTodayKey, parseDateKey, formatDateKey, getDaysInMonth } from "../domain/dateUtils";
import {
  addComfortItem,
  addCustomTag as addCustomTagReducer,
  declineCycleOnboarding,
  deleteComfortItem,
  deleteMoodEntry,
  removeCustomTag as removeCustomTagReducer,
  saveCycleConfig,
  setCycleEnabled,
  toggleComfortFavorite,
  toggleCyclePeek,
  toggleInsightsCycleDrawer,
  togglePeriodStartDate,
  updateSettings,
  upsertMoodEntry,
} from "../domain/reducers";
import { createEmptyData, createSampleData } from "../domain/seedData";
import { parsePersistedData, validateTagName } from "../domain/validation";
import { buildWidgetSnapshot, parseCheckinDeepLink } from "../domain/widget";
import { DEFAULT_TAGS, REMINDER_TIMES } from "../domain/moods";
import type {
  AppTab,
  CalendarView,
  ComfortType,
  CycleSchedule,
  FontPreset,
  MoodDraft,
  MoodId,
  PersistedDataV1,
  WidgetSnapshot,
} from "../domain/types";
import { authenticateWithBiometrics } from "../services/biometrics";
import { isGowunBatangLoaded, loadGowunBatangFonts } from "../services/fonts/fontLoader";
import { triggerSelectionHaptic, triggerSuccessHaptic } from "../services/haptics";
import { syncDailyReminder } from "../services/notifications";
import { syncWidgetSnapshot } from "../services/widget";
import {
  getStorageEngineLabel,
  loadAppData,
  saveAppData,
} from "../services/storage";
import { ThemeProvider } from "../theme/ThemeContext";
import { getThemePalette } from "../theme/tokens";

interface AppContextValue {
  hydrated: boolean;
  todayKey: string;
  data: PersistedDataV1;
  cycleSchedule: CycleSchedule;
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  calendarView: CalendarView;
  setCalendarView: (view: CalendarView) => void;
  year: number;
  month: number;
  selectedDate: string;
  selectDate: (dateKey: string) => void;
  jumpToDate: (dateKey: string) => void;
  shiftMonth: (delta: number) => void;

  // Modals & Overlays
  checkinDate: string | null;
  checkinInitialMood: MoodId | null;
  openCheckin: (dateKey: string, initialMood?: MoodId) => void;
  closeCheckin: () => void;
  widgetSnapshot: WidgetSnapshot;
  handleDeepLink: (url: string) => void;
  ritualMood: MoodId | null;
  openRitual: (mood: MoodId) => void;
  closeRitual: () => void;
  cycleModalStep: "optin" | "config" | null;
  openCycleModal: (step: "optin" | "config") => void;
  closeCycleModal: () => void;
  setCycleModalStep: (step: "optin" | "config") => void;

  // Lock & Toast
  locked: boolean;
  unlockApp: () => Promise<void>;
  toast: string | null;
  showToast: (msg: string) => void;

  // Domain Actions
  saveMood: (dateKey: string, draft: MoodDraft) => void;
  removeMood: (dateKey: string) => void;
  addComfort: (type: ComfortType, text: string) => boolean;
  toggleComfortFav: (id: string) => void;
  removeComfort: (id: string) => void;
  saveCycle: (input: { lastStart: string; cycleLength: number; periodLength: number }) => void;
  declineCycle: () => void;
  setCycleFeatureEnabled: (enabled: boolean) => void;
  togglePeek: () => void;
  toggleInsightsDrawer: () => void;
  togglePeriodStart: (dateKey: string) => void;
  toggleTheme: () => void;
  setThemeDark: (isDark: boolean) => void;
  setFontPreset: (preset: FontPreset) => void;
  toggleReminder: (enabled: boolean) => void;
  cycleReminderTime: () => void;
  toggleBiometric: (enabled: boolean) => Promise<void>;
  addCustomTag: (rawTag: string) => { readonly ok: boolean; readonly error?: string };
  removeCustomTag: (tag: string) => void;
  resetToSample: () => void;
  resetToEmpty: () => void;
  importBackupJson: (
    rawJson: string
  ) => { readonly ok: true } | { readonly ok: false; readonly error: string };
  storageEngineLabel: string;
}

const AppContext = createContext<AppContextValue | null>(null);

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [todayKey, setTodayKey] = useState(() => getTodayKey());
  const todayParts = useMemo(() => parseDateKey(todayKey), [todayKey]);

  const [hydrated, setHydrated] = useState(false);
  const [data, setData] = useState<PersistedDataV1>(() => createEmptyData());
  const storageEngineLabel = useMemo(() => getStorageEngineLabel(), []);
  const [activeTab, setActiveTabState] = useState<AppTab>("calendar");
  const [calendarView, setCalendarView] = useState<CalendarView>("month");
  const [year, setYear] = useState(todayParts.year);
  const [month, setMonth] = useState(todayParts.month);
  const [selectedDate, setSelectedDate] = useState(todayKey);

  const todayKeyRef = useRef(todayKey);
  const selectedDateRef = useRef(selectedDate);
  useEffect(() => {
    todayKeyRef.current = todayKey;
  }, [todayKey]);
  useEffect(() => {
    selectedDateRef.current = selectedDate;
  }, [selectedDate]);

  const refreshTodayIfChanged = useCallback(() => {
    const nextToday = getTodayKey();
    const prevToday = todayKeyRef.current;
    if (nextToday !== prevToday) {
      todayKeyRef.current = nextToday;
      setTodayKey(nextToday);
      if (selectedDateRef.current === prevToday) {
        const nextParts = parseDateKey(nextToday);
        setSelectedDate(nextToday);
        setYear(nextParts.year);
        setMonth(nextParts.month);
      }
    }
  }, []);

  const [checkinDate, setCheckinDate] = useState<string | null>(null);
  const [checkinInitialMood, setCheckinInitialMood] = useState<MoodId | null>(null);
  const [ritualMood, setRitualMood] = useState<MoodId | null>(null);
  const [cycleModalStep, setCycleModalStep] = useState<"optin" | "config" | null>(null);
  const [locked, setLocked] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [gowunFontReady, setGowunFontReady] = useState(() => isGowunBatangLoaded());

  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => {
      setToast(null);
    }, 2400);
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const loaded = await loadAppData();
      if (!mounted) return;
      if (loaded) {
        setData(loaded);
        if (loaded.settings.biometricEnabled) {
          setLocked(true);
        }
        if (!loaded.cycle.onboardingCompleted) {
          setCycleModalStep("optin");
        }
        if (loaded.settings.reminderEnabled) {
          syncDailyReminder(true, loaded.settings.reminderTime).catch(() => {});
        }
        if (loaded.settings.fontPreset === "gowun") {
          loadGowunBatangFonts()
            .then((ok) => {
              if (ok && mounted) setGowunFontReady(true);
            })
            .catch(() => {});
        }
      } else {
        // True first-launch flow: start empty & show welcoming onboarding modal
        const fresh = createEmptyData();
        setData(fresh);
        setCycleModalStep("optin");
      }
      setHydrated(true);
    })();
    return () => {
      mounted = false;
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  // Privacy guard: auto-hide secret rhythm peek & drawers (and re-lock) on background
  const biometricEnabledRef = useRef(false);
  useEffect(() => {
    biometricEnabledRef.current = data.settings.biometricEnabled;
  }, [data.settings.biometricEnabled]);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextState: AppStateStatus) => {
      if (nextState === "background" || nextState === "inactive") {
        setData((prev) => ({
          ...prev,
          cycle: {
            ...prev.cycle,
            peekOpen: false,
            insightsCycleOpen: false,
          },
        }));
        if (biometricEnabledRef.current) {
          setLocked(true);
        }
      } else if (nextState === "active") {
        refreshTodayIfChanged();
      }
    });

    const handleVisibility = () => {
      if (typeof document !== "undefined" && document.visibilityState === "visible") {
        refreshTodayIfChanged();
      }
    };
    if (Platform.OS === "web" && typeof document !== "undefined") {
      document.addEventListener("visibilitychange", handleVisibility);
    }

    return () => {
      subscription.remove();
      if (Platform.OS === "web" && typeof document !== "undefined") {
        document.removeEventListener("visibilitychange", handleVisibility);
      }
    };
  }, [refreshTodayIfChanged]);

  const commit = useCallback(
    (updater: (prev: PersistedDataV1) => PersistedDataV1) => {
      setData((prev) => {
        const next = updater(prev);
        saveAppData(next).catch((err) => {
          console.error("[storage] save failed:", err);
          showToast("저장에 실패했어요. 저장 공간을 확인해 주세요");
        });
        return next;
      });
    },
    [showToast]
  );

  const cycleSchedule = useMemo(
    () => computeCycleSchedule(data.cycle, todayKey),
    [data.cycle, todayKey]
  );

  const setActiveTab = useCallback((tab: AppTab) => {
    triggerSelectionHaptic();
    setActiveTabState(tab);
  }, []);

  const selectDate = useCallback((dateKey: string) => {
    triggerSelectionHaptic();
    setSelectedDate(dateKey);
  }, []);

  const jumpToDate = useCallback((dateKey: string) => {
    const p = parseDateKey(dateKey);
    setYear(p.year);
    setMonth(p.month);
    setSelectedDate(dateKey);
    setCalendarView("month");
  }, []);

  const shiftMonth = useCallback(
    (delta: number) => {
      triggerSelectionHaptic();
      let nextYear = year;
      let nextMonth = month + delta;
      if (nextMonth < 1) {
        nextMonth = 12;
        nextYear -= 1;
      } else if (nextMonth > 12) {
        nextMonth = 1;
        nextYear += 1;
      }
      const maxDay = getDaysInMonth(nextYear, nextMonth);
      const curDay = parseDateKey(selectedDate).day;
      setYear(nextYear);
      setMonth(nextMonth);
      setSelectedDate(formatDateKey(nextYear, nextMonth, Math.min(curDay, maxDay)));
    },
    [year, month, selectedDate]
  );

  const openCheckin = useCallback((dateKey: string, initialMood?: MoodId) => {
    triggerSelectionHaptic();
    setSelectedDate(dateKey);
    setCheckinInitialMood(initialMood ?? null);
    setCheckinDate(dateKey);
  }, []);

  const closeCheckin = useCallback(() => {
    setCheckinDate(null);
    setCheckinInitialMood(null);
  }, []);

  const handleDeepLink = useCallback(
    (url: string) => {
      const parsed = parseCheckinDeepLink(url);
      if (!parsed) return;
      const today = getTodayKey();
      const parts = parseDateKey(today);
      setActiveTabState("calendar");
      setCalendarView("month");
      setYear(parts.year);
      setMonth(parts.month);
      setSelectedDate(today);
      setCheckinInitialMood(parsed.mood ?? null);
      setCheckinDate(today);
    },
    []
  );

  // Listen to native/web widget deep links (maumgyeol://checkin?mood=...)
  const initialDeepLinkHandled = useRef(false);
  useEffect(() => {
    if (!hydrated) return;
    if (!initialDeepLinkHandled.current) {
      initialDeepLinkHandled.current = true;
      if (Platform.OS === "web" && typeof window !== "undefined") {
        handleDeepLink(window.location.href);
      } else {
        Linking.getInitialURL()
          .then((url) => {
            if (url) handleDeepLink(url);
          })
          .catch(() => {});
      }
    }
    const sub = Linking.addEventListener("url", ({ url }) => {
      handleDeepLink(url);
    });
    return () => sub.remove();
  }, [hydrated, handleDeepLink]);

  const widgetSnapshot = useMemo(
    () => buildWidgetSnapshot(data, todayKey),
    [data, todayKey]
  );

  useEffect(() => {
    if (!hydrated) return;
    syncWidgetSnapshot(widgetSnapshot).catch(() => {});
  }, [hydrated, widgetSnapshot]);
  const openRitual = useCallback((mood: MoodId) => setRitualMood(mood), []);
  const closeRitual = useCallback(() => setRitualMood(null), []);

  const openCycleModal = useCallback((step: "optin" | "config") => {
    triggerSelectionHaptic();
    setCycleModalStep(step);
  }, []);

  const closeCycleModal = useCallback(() => setCycleModalStep(null), []);

  const saveMood = useCallback(
    (dateKey: string, draft: MoodDraft) => {
      commit((prev) =>
        upsertMoodEntry(prev, dateKey, draft, new Date().toISOString(), makeId("c"))
      );
      setSelectedDate(dateKey);
      setCheckinDate(null);
      setRitualMood(draft.mood);
      triggerSuccessHaptic();
    },
    [commit]
  );

  const removeMood = useCallback(
    (dateKey: string) => {
      commit((prev) => deleteMoodEntry(prev, dateKey));
      setCheckinDate(null);
      showToast("기록을 삭제했어요");
    },
    [commit, showToast]
  );

  const addComfort = useCallback(
    (type: ComfortType, text: string) => {
      const trimmed = text.trim();
      if (!trimmed) {
        showToast("짧게라도 내용을 입력해 주세요");
        return false;
      }
      commit((prev) => addComfortItem(prev, type, trimmed, todayKey, makeId("c")));
      triggerSuccessHaptic();
      showToast(type === "taste" ? "편안한 취향을 담았어요" : "기분 좋아진 일을 담았어요");
      return true;
    },
    [commit, showToast, todayKey]
  );

  const toggleComfortFav = useCallback(
    (id: string) => {
      triggerSelectionHaptic();
      commit((prev) => toggleComfortFavorite(prev, id));
    },
    [commit]
  );

  const removeComfort = useCallback(
    (id: string) => {
      commit((prev) => deleteComfortItem(prev, id));
      showToast("보관함에서 삭제했어요");
    },
    [commit, showToast]
  );

  const saveCycle = useCallback(
    (input: { lastStart: string; cycleLength: number; periodLength: number }) => {
      commit((prev) => saveCycleConfig(prev, input));
      setCycleModalStep(null);
      triggerSuccessHaptic();
      showToast("달력에 반영했어요 · 상단 🌙 버튼으로 언제든 숨길 수 있어요");
    },
    [commit, showToast]
  );

  const declineCycle = useCallback(() => {
    commit((prev) => declineCycleOnboarding(prev));
    setCycleModalStep(null);
    showToast("감정 달력만 깔끔하게 표시할게요");
  }, [commit, showToast]);

  const setCycleFeatureEnabled = useCallback(
    (enabled: boolean) => {
      commit((prev) => setCycleEnabled(prev, enabled));
      showToast(
        enabled
          ? "월경 주기 기능을 켰어요 · 달력 상단 🌙 버튼으로 확인하세요"
          : "월경 주기 표시를 숨겼어요"
      );
    },
    [commit, showToast]
  );

  const togglePeek = useCallback(() => {
    triggerSelectionHaptic();
    const nextOpen = !data.cycle.peekOpen;
    commit((prev) => toggleCyclePeek(prev));
    showToast(nextOpen ? "내 몸의 리듬을 표시했어요" : "감정 달력만 깔끔하게 표시해요");
  }, [commit, data.cycle.peekOpen, showToast]);

  const toggleInsightsDrawer = useCallback(() => {
    triggerSelectionHaptic();
    commit((prev) => toggleInsightsCycleDrawer(prev));
  }, [commit]);

  const togglePeriodStart = useCallback(
    (dateKey: string) => {
      const wasStart = data.cycle.loggedStarts.includes(dateKey);
      commit((prev) => togglePeriodStartDate(prev, dateKey));
      triggerSelectionHaptic();
      showToast(wasStart ? "생리 시작일 기록을 해제했어요" : "생리 시작일로 기록했어요");
    },
    [commit, data.cycle.loggedStarts, showToast]
  );

  const toggleTheme = useCallback(() => {
    triggerSelectionHaptic();
    commit((prev) =>
      updateSettings(prev, {
        theme: prev.settings.theme === "dark" ? "light" : "dark",
      })
    );
  }, [commit]);

  const setThemeDark = useCallback(
    (isDark: boolean) => {
      commit((prev) => updateSettings(prev, { theme: isDark ? "dark" : "light" }));
    },
    [commit]
  );

  const setFontPreset = useCallback(
    (preset: FontPreset) => {
      triggerSelectionHaptic();
      if (preset === "gowun" && !isGowunBatangLoaded()) {
        showToast("고운바탕 글꼴을 불러오는 중이에요...");
        loadGowunBatangFonts()
          .then((ok) => {
            if (!ok) {
              showToast("글꼴을 불러오지 못했어요. 다시 시도해 주세요");
              return;
            }
            setGowunFontReady(true);
            commit((prev) => updateSettings(prev, { fontPreset: "gowun" }));
            showToast("글꼴을 고운바탕(으)로 바꿨어요");
          })
          .catch(() => {
            showToast("글꼴을 불러오지 못했어요. 다시 시도해 주세요");
          });
        return;
      }
      commit((prev) => updateSettings(prev, { fontPreset: preset }));
      const label =
        preset === "pretendard"
          ? "Pretendard"
          : preset === "gowun"
            ? "고운바탕"
            : "시스템 기본";
      showToast(`글꼴을 ${label}(으)로 바꿨어요`);
    },
    [commit, showToast]
  );

  const toggleReminder = useCallback(
    (enabled: boolean) => {
      commit((prev) => updateSettings(prev, { reminderEnabled: enabled }));
      syncDailyReminder(enabled, data.settings.reminderTime)
        .then((res) => {
          if (enabled && res.reason === "denied") {
            commit((prev) => updateSettings(prev, { reminderEnabled: false }));
            showToast("알림 권한이 꺼져 있어요. 기기 설정에서 허용해 주세요");
          } else if (enabled && res.reason === "unsupported") {
            showToast("저녁 마음 알림 설정을 저장했어요 (모바일 앱에서 울려요)");
          } else {
            showToast(
              enabled
                ? `${data.settings.reminderTime}에 조용히 알려드릴게요`
                : "알림을 잠시 껐어요"
            );
          }
        })
        .catch(() => {
          showToast(enabled ? "저녁 마음 알림 설정을 저장했어요" : "알림을 잠시 껐어요");
        });
    },
    [commit, data.settings.reminderTime, showToast]
  );

  const cycleReminderTime = useCallback(() => {
    triggerSelectionHaptic();
    const curIdx = REMINDER_TIMES.indexOf(data.settings.reminderTime);
    const nextTime = REMINDER_TIMES[(curIdx + 1) % REMINDER_TIMES.length];
    commit((prev) => updateSettings(prev, { reminderTime: nextTime }));
    if (data.settings.reminderEnabled) {
      syncDailyReminder(true, nextTime).catch(() => {});
    }
    showToast(`알림 시간이 ${nextTime}로 변경됐어요`);
  }, [commit, data.settings.reminderEnabled, data.settings.reminderTime, showToast]);

  const addCustomTag = useCallback(
    (rawTag: string): { readonly ok: boolean; readonly error?: string } => {
      const existing = [...DEFAULT_TAGS, ...(data.settings.customTags ?? [])];
      const validated = validateTagName(rawTag, existing);
      if (!validated.ok) {
        return { ok: false, error: validated.error };
      }
      if ((data.settings.customTags ?? []).length >= 20) {
        return { ok: false, error: "나만의 태그는 최대 20개까지 추가할 수 있어요." };
      }
      commit((prev) => addCustomTagReducer(prev, validated.value));
      triggerSelectionHaptic();
      showToast(`#${validated.value} 태그를 추가했어요`);
      return { ok: true };
    },
    [commit, data.settings.customTags, showToast]
  );

  const removeCustomTag = useCallback(
    (tag: string) => {
      commit((prev) => removeCustomTagReducer(prev, tag));
      triggerSelectionHaptic();
      showToast(`#${tag} 태그를 삭제했어요`);
    },
    [commit, showToast]
  );

  const toggleBiometric = useCallback(
    async (enabled: boolean) => {
      if (enabled) {
        const res = await authenticateWithBiometrics("생체인증 잠금을 켜기 위해 확인해 주세요");
        if (!res.ok) {
          showToast("인증이 취소되어 잠금을 켜지 않았어요");
          return;
        }
      }
      commit((prev) => updateSettings(prev, { biometricEnabled: enabled }));
      showToast(enabled ? "생체인증 잠금이 활성화됐어요" : "생체인증 잠금을 해제했어요");
    },
    [commit, showToast]
  );

  const unlockApp = useCallback(async () => {
    const res = await authenticateWithBiometrics();
    if (res.ok) {
      setLocked(false);
    } else {
      showToast("인증에 실패했어요. 다시 시도해 주세요");
    }
  }, [showToast]);

  const resetToSample = useCallback(() => {
    const next = createSampleData(todayKey);
    commit(() => next);
    setCycleModalStep(null);
    setYear(todayParts.year);
    setMonth(todayParts.month);
    setSelectedDate(todayKey);
    setActiveTabState("calendar");
    setCalendarView("month");
    showToast("샘플 데이터로 둘러보기를 시작해요");
  }, [commit, showToast, todayKey, todayParts]);

  const resetToEmpty = useCallback(() => {
    const next = createEmptyData();
    commit(() => next);
    setYear(todayParts.year);
    setMonth(todayParts.month);
    setSelectedDate(todayKey);
    setActiveTabState("calendar");
    setCalendarView("month");
    showToast("모든 기록을 비우고 새로 시작해요");
  }, [commit, showToast, todayKey, todayParts]);

  const importBackupJson = useCallback(
    (rawJson: string): { readonly ok: true } | { readonly ok: false; readonly error: string } => {
      const parsed = parsePersistedData(rawJson);
      if (!parsed.ok) {
        return { ok: false, error: parsed.error };
      }
      const sanitized: PersistedDataV1 = {
        ...parsed.data,
        cycle: {
          ...parsed.data.cycle,
          peekOpen: false,
          insightsCycleOpen: false,
        },
      };
      commit(() => sanitized);
      setCycleModalStep(null);
      showToast(
        `백업을 복원했어요 (기록 ${Object.keys(sanitized.entries).length}건 · 쉼표 ${sanitized.comforts.length}건)`
      );
      return { ok: true };
    },
    [commit, showToast]
  );

  const effectiveFontPreset: FontPreset =
    data.settings.fontPreset === "gowun" && !gowunFontReady
      ? "pretendard"
      : data.settings.fontPreset ?? "pretendard";

  const palette = useMemo(
    () => getThemePalette(data.settings.theme, effectiveFontPreset),
    [data.settings.theme, effectiveFontPreset]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      hydrated,
      todayKey,
      data,
      cycleSchedule,
      activeTab,
      setActiveTab,
      calendarView,
      setCalendarView,
      year,
      month,
      selectedDate,
      selectDate,
      jumpToDate,
      shiftMonth,
      checkinDate,
      checkinInitialMood,
      openCheckin,
      closeCheckin,
      widgetSnapshot,
      handleDeepLink,
      ritualMood,
      openRitual,
      closeRitual,
      cycleModalStep,
      openCycleModal,
      closeCycleModal,
      setCycleModalStep,
      locked,
      unlockApp,
      toast,
      showToast,
      saveMood,
      removeMood,
      addComfort,
      toggleComfortFav,
      removeComfort,
      saveCycle,
      declineCycle,
      setCycleFeatureEnabled,
      togglePeek,
      toggleInsightsDrawer,
      togglePeriodStart,
      toggleTheme,
      setThemeDark,
      setFontPreset,
      toggleReminder,
      cycleReminderTime,
      toggleBiometric,
      addCustomTag,
      removeCustomTag,
      resetToSample,
      resetToEmpty,
      importBackupJson,
      storageEngineLabel,
    }),
    [
      hydrated,
      todayKey,
      data,
      cycleSchedule,
      activeTab,
      setActiveTab,
      calendarView,
      year,
      month,
      selectedDate,
      selectDate,
      jumpToDate,
      shiftMonth,
      checkinDate,
      checkinInitialMood,
      openCheckin,
      closeCheckin,
      widgetSnapshot,
      handleDeepLink,
      ritualMood,
      openRitual,
      closeRitual,
      cycleModalStep,
      openCycleModal,
      closeCycleModal,
      locked,
      unlockApp,
      toast,
      showToast,
      saveMood,
      removeMood,
      addComfort,
      toggleComfortFav,
      removeComfort,
      saveCycle,
      declineCycle,
      setCycleFeatureEnabled,
      togglePeek,
      toggleInsightsDrawer,
      togglePeriodStart,
      toggleTheme,
      setThemeDark,
      setFontPreset,
      toggleReminder,
      cycleReminderTime,
      toggleBiometric,
      addCustomTag,
      removeCustomTag,
      resetToSample,
      resetToEmpty,
      importBackupJson,
      storageEngineLabel,
    ]
  );

  return (
    <AppContext.Provider value={value}>
      <ThemeProvider palette={palette}>{children}</ThemeProvider>
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used inside AppProvider");
  }
  return ctx;
}
