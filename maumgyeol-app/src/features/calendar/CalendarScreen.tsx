import React from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { AppText as Text } from "../../components/AppText";
import { BrandLogo } from "../../components/BrandLogo";
import { MoonIcon } from "../../components/Icons";
import { SegmentedControl } from "../../components/SegmentedControl";
import type { CalendarView } from "../../domain/types";
import { useApp } from "../../store/AppContext";
import { useTheme } from "../../theme/ThemeContext";
import { CycleSummaryBar } from "./CycleSummaryBar";
import { DailyMemoryCard } from "./DailyMemoryCard";
import { MonthCalendarGrid } from "./MonthCalendarGrid";
import { TodayCheckinBanner } from "./TodayCheckinBanner";
import { YearPixelsGrid } from "./YearPixelsGrid";

const VIEW_OPTIONS: readonly { readonly value: CalendarView; readonly label: string }[] = [
  { value: "month", label: "월간" },
  { value: "year", label: "연간" },
];

export function CalendarScreen() {
  const theme = useTheme();
  const {
    todayKey,
    data,
    cycleSchedule,
    calendarView,
    setCalendarView,
    year,
    month,
    selectedDate,
    selectDate,
    jumpToDate,
    shiftMonth,
    openCheckin,
    openCycleModal,
    togglePeek,
    togglePeriodStart,
  } = useApp();

  const isCycleVisible = data.cycle.enabled && data.cycle.peekOpen;
  const visibleSchedule = isCycleVisible
    ? cycleSchedule
    : { ...cycleSchedule, enabled: false };

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.topbar}>
        <View style={styles.brandRow}>
          <BrandLogo size="sm" />
          <View style={styles.titleWrap}>
            <Text style={[styles.title, { color: theme.textPrimary }]}>마음결</Text>
            <Text style={[styles.subtitle, { color: theme.textMuted }]}>
              오늘 내 마음은 어떤 색인가요?
            </Text>
          </View>
        </View>

        <View style={styles.controls}>
          {data.cycle.enabled && calendarView === "month" && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="내 몸의 리듬 보기 토글"
              accessibilityState={{ selected: data.cycle.peekOpen }}
              onPress={togglePeek}
              style={[
                styles.peekBtn,
                {
                  backgroundColor: data.cycle.peekOpen
                    ? theme.cyclePeriodSoft
                    : theme.subtle,
                  borderColor: data.cycle.peekOpen
                    ? theme.cyclePeriod
                    : theme.border,
                },
              ]}
            >
              <MoonIcon
                size={15}
                color={
                  data.cycle.peekOpen ? theme.cyclePeriodInk : theme.textMuted
                }
                filled={data.cycle.peekOpen}
              />
            </Pressable>
          )}
          <SegmentedControl
            options={VIEW_OPTIONS}
            value={calendarView}
            onChange={setCalendarView}
          />
        </View>
      </View>

      {isCycleVisible && calendarView === "month" && (
        <CycleSummaryBar
          schedule={cycleSchedule}
          onPressSettings={() => openCycleModal("config")}
        />
      )}

      {calendarView === "month" && !data.entries[todayKey] && (
        <TodayCheckinBanner onPress={() => openCheckin(todayKey)} />
      )}

      {calendarView === "month" ? (
        <MonthCalendarGrid
          year={year}
          month={month}
          todayKey={todayKey}
          selectedDate={selectedDate}
          entries={data.entries}
          visibleSchedule={visibleSchedule}
          onShiftMonth={shiftMonth}
          onPressDay={(dateKey, isTodayWithoutEntry) => {
            if (isTodayWithoutEntry) openCheckin(dateKey);
            else selectDate(dateKey);
          }}
        />
      ) : (
        <YearPixelsGrid
          year={year}
          todayKey={todayKey}
          entries={data.entries}
          onSelectDate={jumpToDate}
        />
      )}

      <DailyMemoryCard
        dateKey={selectedDate}
        todayKey={todayKey}
        entry={data.entries[selectedDate]}
        visibleSchedule={visibleSchedule}
        isPeriodStart={data.cycle.loggedStarts.includes(selectedDate)}
        onEdit={() => openCheckin(selectedDate)}
        onTogglePeriodStart={() => togglePeriodStart(selectedDate)}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 112,
    gap: 14,
  },
  topbar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  titleWrap: {
    flex: 1,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 12.5,
    marginTop: 1,
  },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  peekBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
