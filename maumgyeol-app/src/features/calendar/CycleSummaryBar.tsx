import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { AppText as Text } from "../../components/AppText";
import { formatMonthDay } from "../../domain/dateUtils";
import type { CycleSchedule } from "../../domain/types";
import { useTheme } from "../../theme/ThemeContext";
import { RADII } from "../../theme/tokens";

interface CycleSummaryBarProps {
  schedule: CycleSchedule;
  onPressSettings: () => void;
}

export function CycleSummaryBar({ schedule, onPressSettings }: CycleSummaryBarProps) {
  const theme = useTheme();
  if (!schedule.enabled) return null;

  const dLabel =
    schedule.daysUntilNextPeriod === 0
      ? "D-Day"
      : schedule.daysUntilNextPeriod > 0
      ? `D-${schedule.daysUntilNextPeriod}`
      : `D+${Math.abs(schedule.daysUntilNextPeriod)}`;

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}
    >
      <View style={styles.metrics}>
        {schedule.latestStart ? (
          <>
            <View style={[styles.pill, { backgroundColor: theme.subtle }]}>
              <Text style={[styles.pillText, { color: theme.textPrimary }]}>
                {schedule.cycleDay >= 1
                  ? `주기 ${schedule.cycleDay}일차`
                  : `직전 ${formatMonthDay(schedule.latestStart)}`}
              </Text>
            </View>
            <View style={[styles.pill, { backgroundColor: theme.cyclePeriodSoft }]}>
              <Text style={[styles.pillText, { color: theme.cyclePeriodInk }]}>
                다음 생리 {formatMonthDay(schedule.nextPeriodStart)} · {dLabel}
              </Text>
            </View>
            <View style={[styles.pill, { backgroundColor: theme.cycleOvulationSoft }]}>
              <Text style={[styles.pillText, { color: theme.cycleOvulationInk }]}>
                배란일 {formatMonthDay(schedule.currentOvulation)}
              </Text>
            </View>
          </>
        ) : (
          <View style={[styles.pill, { backgroundColor: theme.cyclePeriodSoft }]}>
            <Text style={[styles.pillText, { color: theme.cyclePeriodInk }]}>
              직전 생리일을 입력해 주세요
            </Text>
          </View>
        )}
      </View>

      <Pressable
        onPress={onPressSettings}
        style={[styles.editBtn, { backgroundColor: theme.subtle }]}
      >
        <Text style={[styles.editText, { color: theme.textSecondary }]}>주기 설정</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: RADII.md,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  metrics: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    flex: 1,
  },
  pill: {
    paddingVertical: 4,
    paddingHorizontal: 9,
    borderRadius: RADII.pill,
  },
  pillText: {
    fontSize: 11,
    fontWeight: "700",
  },
  editBtn: {
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: RADII.pill,
  },
  editText: {
    fontSize: 11,
    fontWeight: "600",
  },
});
