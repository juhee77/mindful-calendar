import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { AppText as Text } from "../../components/AppText";
import { ChevronLeftIcon, ChevronRightIcon } from "../../components/Icons";
import { OrganicPebble } from "../../components/OrganicPebble";
import { getCycleDayStatus } from "../../domain/cycle";
import {
  formatDateKey,
  getDaysInMonth,
  getFirstWeekdayOfMonth,
} from "../../domain/dateUtils";
import { MOODS, WEEKDAYS_KO } from "../../domain/moods";
import type { CycleSchedule, MoodEntry } from "../../domain/types";
import { useTheme } from "../../theme/ThemeContext";
import { RADII } from "../../theme/tokens";

interface MonthCalendarGridProps {
  year: number;
  month: number;
  todayKey: string;
  selectedDate: string;
  entries: Readonly<Record<string, MoodEntry>>;
  visibleSchedule: CycleSchedule;
  onShiftMonth: (delta: number) => void;
  onPressDay: (dateKey: string, isTodayWithoutEntry: boolean) => void;
}

export function MonthCalendarGrid({
  year,
  month,
  todayKey,
  selectedDate,
  entries,
  visibleSchedule,
  onShiftMonth,
  onPressDay,
}: MonthCalendarGridProps) {
  const theme = useTheme();
  const firstWeekday = getFirstWeekdayOfMonth(year, month);
  const daysInMonth = getDaysInMonth(year, month);

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);

  const weeks: (number | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
          shadowColor: "#2A2825",
          shadowOpacity: theme.isDark ? 0.25 : 0.04,
        },
      ]}
    >
      <View style={styles.navRow}>
        <Pressable
          accessibilityLabel="이전 달"
          onPress={() => onShiftMonth(-1)}
          style={[styles.navBtn, { backgroundColor: theme.subtle }]}
        >
          <ChevronLeftIcon size={17} color={theme.textSecondary} />
        </Pressable>
        <Text style={[styles.monthLabel, { color: theme.textPrimary }]}>
          {year}년 {month}월
        </Text>
        <Pressable
          accessibilityLabel="다음 달"
          onPress={() => onShiftMonth(1)}
          style={[styles.navBtn, { backgroundColor: theme.subtle }]}
        >
          <ChevronRightIcon size={17} color={theme.textSecondary} />
        </Pressable>
      </View>

      <View style={styles.weekdaysRow}>
        {WEEKDAYS_KO.map((w) => (
          <Text key={w} style={[styles.weekday, { color: theme.textMuted }]}>
            {w}
          </Text>
        ))}
      </View>

      <View style={styles.grid}>
        {weeks.map((week, wIdx) => (
          <View key={wIdx} style={styles.weekRow}>
            {week.map((day, dIdx) => {
              if (day === null) {
                return <View key={`empty-${wIdx}-${dIdx}`} style={styles.cell} />;
              }
              const key = formatDateKey(year, month, day);
              const entry = entries[key];
              const isToday = key === todayKey;
              const isSelected = key === selectedDate;
              const isFuture = key > todayKey;
              const cycleStatus = getCycleDayStatus(key, visibleSchedule);
              const hasCycleMark = cycleStatus !== null && cycleStatus.kind !== "none";

              const cellBg = isSelected
                ? theme.primarySoft
                : cycleStatus?.kind === "period"
                ? theme.cyclePeriodSoft
                : cycleStatus?.kind === "ovulation"
                ? theme.cycleOvulationSoft
                : "transparent";

              return (
                <Pressable
                  key={key}
                  onPress={() => onPressDay(key, isToday && !entry)}
                  style={[
                    styles.cell,
                    {
                      backgroundColor: cellBg,
                      borderColor: isSelected
                        ? theme.primary
                        : isToday
                        ? theme.borderStrong
                        : "transparent",
                      borderStyle: isToday && !isSelected ? "dashed" : "solid",
                      opacity: isFuture && !hasCycleMark ? 0.42 : 1,
                    },
                  ]}
                >
                  {hasCycleMark && (
                    <View
                      style={[
                        styles.cycleMark,
                        cycleStatus.kind === "period" && {
                          backgroundColor: theme.cyclePeriod,
                        },
                        cycleStatus.kind === "predicted" && {
                          borderWidth: 1.5,
                          borderColor: theme.cyclePeriod,
                          borderStyle: "dashed",
                          backgroundColor: "transparent",
                        },
                        cycleStatus.kind === "ovulation" && {
                          backgroundColor: theme.cycleOvulation,
                          borderWidth: 2,
                          borderColor: theme.cycleOvulationSoft,
                          width: 9,
                          height: 9,
                          top: 4,
                          right: 4,
                        },
                        cycleStatus.kind === "fertile" && {
                          width: 5,
                          height: 5,
                          top: 6,
                          right: 6,
                          backgroundColor: theme.cycleOvulation,
                          opacity: 0.55,
                        },
                      ]}
                    />
                  )}
                  <Text
                    style={[
                      styles.dayNum,
                      {
                        color: isToday ? theme.primary : theme.textSecondary,
                        fontWeight: isToday ? "700" : "600",
                      },
                    ]}
                  >
                    {day}
                  </Text>
                  <View style={styles.pebbleSlot}>
                    {entry ? (
                      <OrganicPebble mood={entry.mood} size="sm" />
                    ) : isToday ? (
                      <View
                        style={[
                          styles.todayDot,
                          { borderColor: theme.primary },
                        ]}
                      >
                        <Text style={[styles.todayPlus, { color: theme.primary }]}>
                          +
                        </Text>
                      </View>
                    ) : (
                      <View
                        style={[
                          styles.emptyDot,
                          { backgroundColor: theme.border },
                        ]}
                      />
                    )}
                  </View>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>

      <View style={[styles.legend, { borderTopColor: theme.border }]}>
        {MOODS.map((m) => (
          <View key={m.id} style={styles.legendItem}>
            <OrganicPebble mood={m.id} size="xs" />
            <Text style={[styles.legendText, { color: theme.textSecondary }]}>
              {m.label}
            </Text>
          </View>
        ))}
      </View>

      {visibleSchedule.enabled && (
        <View style={[styles.cycleLegend, { borderTopColor: theme.border }]}>
          <View style={styles.cycleLegendItem}>
            <View style={[styles.cDot, { backgroundColor: theme.cyclePeriod }]} />
            <Text style={[styles.cLegendText, { color: theme.textSecondary }]}>생리 기록</Text>
          </View>
          <View style={styles.cycleLegendItem}>
            <View
              style={[
                styles.cDot,
                {
                  borderWidth: 1.5,
                  borderColor: theme.cyclePeriod,
                  borderStyle: "dashed",
                },
              ]}
            />
            <Text style={[styles.cLegendText, { color: theme.textSecondary }]}>생리 예정</Text>
          </View>
          <View style={styles.cycleLegendItem}>
            <View style={[styles.cDot, { backgroundColor: theme.cycleOvulation }]} />
            <Text style={[styles.cLegendText, { color: theme.textSecondary }]}>예상 배란일</Text>
          </View>
          <View style={styles.cycleLegendItem}>
            <View
              style={[
                styles.cDot,
                { width: 5, height: 5, backgroundColor: theme.cycleOvulation, opacity: 0.6 },
              ]}
            />
            <Text style={[styles.cLegendText, { color: theme.textSecondary }]}>가임기</Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    paddingVertical: 15,
    paddingHorizontal: 12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  navRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  navBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  monthLabel: {
    fontSize: 16,
    fontWeight: "700",
  },
  weekdaysRow: {
    flexDirection: "row",
    marginBottom: 6,
  },
  weekday: {
    flex: 1,
    textAlign: "center",
    fontSize: 11,
    fontWeight: "600",
    paddingVertical: 3,
  },
  grid: {
    gap: 4,
  },
  weekRow: {
    flexDirection: "row",
    gap: 2,
  },
  cell: {
    flex: 1,
    height: 52,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    position: "relative",
  },
  cycleMark: {
    position: "absolute",
    top: 5,
    right: 5,
    width: 7,
    height: 7,
    borderRadius: 5,
  },
  dayNum: {
    fontSize: 11.5,
    lineHeight: 13,
  },
  pebbleSlot: {
    width: 24,
    height: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  todayDot: {
    width: 20,
    height: 19,
    borderRadius: 10,
    borderWidth: 1.4,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
  },
  todayPlus: {
    fontSize: 12,
    fontWeight: "700",
    lineHeight: 14,
  },
  legend: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 10,
    marginTop: 12,
    paddingTop: 11,
    borderTopWidth: 1,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  legendText: {
    fontSize: 11,
    fontWeight: "500",
  },
  cycleLegend: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 10,
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
  },
  cycleLegendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  cDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  cLegendText: {
    fontSize: 10.5,
    fontWeight: "600",
  },
});
