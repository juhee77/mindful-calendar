import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { AppText as Text } from "../../components/AppText";
import { OrganicPebble } from "../../components/OrganicPebble";
import { formatDateKey, getDaysInMonth } from "../../domain/dateUtils";
import { MOODS, MOOD_MAP } from "../../domain/moods";
import type { MoodEntry } from "../../domain/types";
import { useTheme } from "../../theme/ThemeContext";
import { RADII } from "../../theme/tokens";

interface YearPixelsGridProps {
  year: number;
  todayKey: string;
  entries: Readonly<Record<string, MoodEntry>>;
  onSelectDate: (dateKey: string) => void;
}

const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const DAYS = Array.from({ length: 31 }, (_, i) => i + 1);

export function YearPixelsGrid({
  year,
  todayKey,
  entries,
  onSelectDate,
}: YearPixelsGridProps) {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.textPrimary }]}>
          {year}년 마음 픽셀
        </Text>
        <Text style={[styles.sub, { color: theme.textMuted }]}>365일의 색</Text>
      </View>

      <View style={styles.row}>
        <Text style={styles.dayLbl} />
        {MONTHS.map((m) => (
          <Text key={m} style={[styles.monthLbl, { color: theme.textMuted }]}>
            {m}
          </Text>
        ))}
      </View>

      <View style={styles.rowsWrap}>
        {DAYS.map((day) => (
          <View key={day} style={styles.row}>
            <Text style={[styles.dayLbl, { color: theme.textMuted }]}>
              {day % 5 === 1 ? day : ""}
            </Text>
            {MONTHS.map((month) => {
              const max = getDaysInMonth(year, month);
              if (day > max) {
                return <View key={`${month}-${day}`} style={styles.cellInvalid} />;
              }
              const key = formatDateKey(year, month, day);
              const entry = entries[key];
              const isToday = key === todayKey;
              return (
                <Pressable
                  key={key}
                  onPress={() => onSelectDate(key)}
                  style={[
                    styles.cell,
                    {
                      backgroundColor: entry
                        ? MOOD_MAP[entry.mood].hex
                        : theme.subtle,
                      borderColor: isToday ? theme.primary : "transparent",
                      borderWidth: isToday ? 1.5 : 0,
                    },
                  ]}
                />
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
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    paddingVertical: 15,
    paddingHorizontal: 12,
  },
  header: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    marginBottom: 10,
    paddingHorizontal: 4,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
  },
  sub: {
    fontSize: 12,
  },
  rowsWrap: {
    gap: 3,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginBottom: 2,
  },
  dayLbl: {
    width: 18,
    fontSize: 9,
    textAlign: "right",
    paddingRight: 2,
  },
  monthLbl: {
    flex: 1,
    fontSize: 9.5,
    fontWeight: "700",
    textAlign: "center",
  },
  cell: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: 3,
  },
  cellInvalid: {
    flex: 1,
    aspectRatio: 1,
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
});
