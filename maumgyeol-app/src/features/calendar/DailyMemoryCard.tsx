import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { AppText as Text } from "../../components/AppText";
import { OrganicPebble } from "../../components/OrganicPebble";
import { getCycleDayStatus } from "../../domain/cycle";
import { formatKoreanDate } from "../../domain/dateUtils";
import { MOOD_MAP } from "../../domain/moods";
import type { CycleSchedule, MoodEntry } from "../../domain/types";
import { useTheme } from "../../theme/ThemeContext";
import { RADII } from "../../theme/tokens";

interface DailyMemoryCardProps {
  dateKey: string;
  todayKey: string;
  entry?: MoodEntry;
  visibleSchedule: CycleSchedule;
  isPeriodStart: boolean;
  onEdit: () => void;
  onTogglePeriodStart: () => void;
}

export function DailyMemoryCard({
  dateKey,
  todayKey,
  entry,
  visibleSchedule,
  isPeriodStart,
  onEdit,
  onTogglePeriodStart,
}: DailyMemoryCardProps) {
  const theme = useTheme();
  const cycleStatus = getCycleDayStatus(dateKey, visibleSchedule);

  const cycleBar = visibleSchedule.enabled && cycleStatus ? (
    <View style={[styles.cycleBar, { backgroundColor: theme.subtle }]}>
      <View style={styles.cycleStatusRow}>
        {cycleStatus.kind !== "none" && (
          <View
            style={[
              styles.cDot,
              cycleStatus.kind === "period" && { backgroundColor: theme.cyclePeriod },
              cycleStatus.kind === "predicted" && {
                borderWidth: 1.5,
                borderColor: theme.cyclePeriod,
                borderStyle: "dashed",
              },
              cycleStatus.kind === "ovulation" && { backgroundColor: theme.cycleOvulation },
              cycleStatus.kind === "fertile" && {
                backgroundColor: theme.cycleOvulation,
                opacity: 0.55,
              },
            ]}
          />
        )}
        <Text
          style={[
            styles.cycleStatusText,
            {
              color:
                cycleStatus.kind === "period" || cycleStatus.kind === "predicted"
                  ? theme.cyclePeriodInk
                  : cycleStatus.kind === "ovulation" || cycleStatus.kind === "fertile"
                  ? theme.cycleOvulationInk
                  : theme.textSecondary,
            },
          ]}
        >
          {cycleStatus.label}
        </Text>
      </View>

      <Pressable
        onPress={onTogglePeriodStart}
        style={[
          styles.cycleToggle,
          {
            backgroundColor: isPeriodStart
              ? theme.cyclePeriod
              : theme.cyclePeriodSoft,
          },
        ]}
      >
        <Text
          style={[
            styles.cycleToggleText,
            { color: isPeriodStart ? "#FFFFFF" : theme.cyclePeriodInk },
          ]}
        >
          {isPeriodStart ? "시작일 해제" : "이 날 생리 시작"}
        </Text>
      </Pressable>
    </View>
  ) : null;

  if (!entry) {
    return (
      <View
        style={[
          styles.card,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <View style={styles.emptyWrap}>
          <OrganicPebble mood="neutral" size="md" />
          <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>
            {formatKoreanDate(dateKey)}
          </Text>
          <Text style={[styles.emptySub, { color: theme.textMuted }]}>
            아직 담긴 마음 조약돌이 없어요. 3초 만에 남겨볼까요?
          </Text>
          <Pressable
            onPress={onEdit}
            style={[styles.primarySm, { backgroundColor: theme.primary }]}
          >
            <Text style={styles.primarySmText}>이 날의 마음 기록하기</Text>
          </Pressable>
        </View>
        {cycleBar}
      </View>
    );
  }

  const moodDef = MOOD_MAP[entry.mood];
  const moodTheme = theme.moods[entry.mood];

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}
    >
      <View style={styles.topRow}>
        <View style={styles.moodGroup}>
          <OrganicPebble mood={entry.mood} size="md" />
          <View>
            <Text style={[styles.dateText, { color: theme.textMuted }]}>
              {formatKoreanDate(dateKey)}
            </Text>
            <View style={styles.moodTitleRow}>
              <Text style={[styles.moodTitle, { color: theme.textPrimary }]}>
                {moodDef.label}
              </Text>
              <View style={[styles.badge, { backgroundColor: moodTheme.soft }]}>
                <Text style={[styles.badgeText, { color: moodTheme.ink }]}>
                  {dateKey === todayKey ? "오늘" : "기록됨"}
                </Text>
              </View>
            </View>
          </View>
        </View>

        <Pressable
          onPress={onEdit}
          style={[styles.editBtn, { backgroundColor: theme.primarySoft }]}
        >
          <Text style={[styles.editBtnText, { color: theme.primary }]}>수정</Text>
        </Pressable>
      </View>

      {cycleBar}

      {entry.goodThing ? (
        <View
          style={[
            styles.goodBox,
            { backgroundColor: theme.accentSoft },
          ]}
        >
          <View style={[styles.goodDot, { backgroundColor: theme.accent }]} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.goodLabel, { color: theme.accent }]}>
              기분 좋아진 일 · 나를 편안하게 한 것
            </Text>
            <Text style={[styles.goodText, { color: theme.textPrimary }]}>
              {entry.goodThing}
            </Text>
          </View>
        </View>
      ) : null}

      {entry.memo ? (
        <View style={[styles.memoBox, { backgroundColor: theme.subtle }]}>
          <Text style={[styles.memoText, { color: theme.textPrimary }]}>
            {entry.memo}
          </Text>
        </View>
      ) : null}

      {entry.tags.length > 0 && (
        <View style={styles.tagsRow}>
          {entry.tags.map((tag) => (
            <View key={tag} style={[styles.tagChip, { backgroundColor: theme.subtle }]}>
              <Text style={[styles.tagText, { color: theme.textSecondary }]}>
                #{tag}
              </Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  moodGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  dateText: {
    fontSize: 12,
    fontWeight: "600",
  },
  moodTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginTop: 2,
  },
  moodTitle: {
    fontSize: 16.5,
    fontWeight: "700",
  },
  badge: {
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: RADII.pill,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "700",
  },
  editBtn: {
    paddingVertical: 7,
    paddingHorizontal: 13,
    borderRadius: RADII.pill,
  },
  editBtnText: {
    fontSize: 12.5,
    fontWeight: "700",
  },
  cycleBar: {
    borderRadius: RADII.sm,
    paddingVertical: 8,
    paddingHorizontal: 11,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  cycleStatusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  cDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  cycleStatusText: {
    fontSize: 12,
    fontWeight: "700",
  },
  cycleToggle: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: RADII.pill,
  },
  cycleToggleText: {
    fontSize: 11,
    fontWeight: "700",
  },
  goodBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 9,
    borderRadius: RADII.sm,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  goodDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 5,
  },
  goodLabel: {
    fontSize: 10.5,
    fontWeight: "700",
    marginBottom: 2,
  },
  goodText: {
    fontSize: 13,
    fontWeight: "600",
    lineHeight: 18,
  },
  memoBox: {
    borderRadius: RADII.sm,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  memoText: {
    fontSize: 13.5,
    lineHeight: 20,
  },
  tagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  tagChip: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: RADII.pill,
  },
  tagText: {
    fontSize: 11.5,
    fontWeight: "600",
  },
  emptyWrap: {
    alignItems: "center",
    paddingVertical: 8,
    gap: 9,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: "700",
  },
  emptySub: {
    fontSize: 12.5,
    textAlign: "center",
  },
  primarySm: {
    marginTop: 2,
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: RADII.pill,
  },
  primarySmText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
});
