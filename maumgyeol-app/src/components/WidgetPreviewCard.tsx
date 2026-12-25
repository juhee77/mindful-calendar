import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { AppText as Text } from "./AppText";
import { OrganicPebble } from "./OrganicPebble";
import type { WidgetSnapshot } from "../domain/types";
import { useTheme } from "../theme/ThemeContext";
import { RADII } from "../theme/tokens";

interface WidgetPreviewCardProps {
  snapshot: WidgetSnapshot;
  onTapDeepLink: (url: string) => void;
}

export function WidgetPreviewCard({
  snapshot,
  onTapDeepLink,
}: WidgetPreviewCardProps) {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.widget,
        { backgroundColor: theme.canvas, borderColor: theme.border },
      ]}
    >
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={[styles.title, { color: theme.textPrimary }]}>
            마음결 · 오늘 어떤 색인가요?
          </Text>
          <Text style={[styles.subtitle, { color: theme.textMuted }]}>
            {snapshot.todayMoodLabel
              ? `오늘의 마음: ${snapshot.todayMoodLabel} · ${snapshot.streakDays}일 연속`
              : "조약돌을 탭해 원탭 체크인 미리보기"}
          </Text>
        </View>
        <View style={[styles.badge, { backgroundColor: theme.primarySoft }]}>
          <Text style={[styles.badgeText, { color: theme.primary }]}>
            {snapshot.monthlyCount}일
          </Text>
        </View>
      </View>

      <View style={styles.pebbleRow}>
        {snapshot.quickMoods.map((mood) => {
          const isToday = snapshot.todayMood === mood.id;
          return (
            <Pressable
              key={mood.id}
              accessibilityRole="button"
              accessibilityLabel={`위젯에서 ${mood.label} 체크인 열기`}
              onPress={() => onTapDeepLink(mood.deepLink)}
              style={[
                styles.pebbleBtn,
                isToday && {
                  borderColor: theme.primary,
                  backgroundColor: theme.primarySoft,
                },
              ]}
            >
              <OrganicPebble mood={mood.id} size="sm" />
              <Text style={[styles.pebbleLabel, { color: theme.textPrimary }]}>
                {mood.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={[styles.hint, { color: theme.textMuted }]}>
        딥링크: maumgyeol://checkin?mood=... · 네이티브 빌드(npx expo prebuild) 시 홈/잠금 화면에 추가됩니다.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  widget: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: 14,
    gap: 11,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 8,
  },
  headerLeft: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 13.5,
    fontWeight: "700",
  },
  subtitle: {
    fontSize: 11.5,
  },
  badge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADII.pill,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "700",
  },
  pebbleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 4,
  },
  pebbleBtn: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 6,
    borderRadius: RADII.sm,
    borderWidth: 1,
    borderColor: "transparent",
    gap: 4,
  },
  pebbleLabel: {
    fontSize: 10.5,
    fontWeight: "600",
  },
  hint: {
    fontSize: 10.5,
    lineHeight: 15,
  },
});
