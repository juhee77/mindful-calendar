import React, { useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { AppText as Text } from "../../components/AppText";
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from "../../components/Icons";
import { OrganicPebble } from "../../components/OrganicPebble";
import { formatMonthDay } from "../../domain/dateUtils";
import { computeMonthlyInsights, searchMoodEntries } from "../../domain/insights";
import { MOOD_MAP } from "../../domain/moods";
import { useApp } from "../../store/AppContext";
import { useTheme } from "../../theme/ThemeContext";
import { RADII } from "../../theme/tokens";
import { MonthlyPosterModal } from "./MonthlyPosterModal";

export function InsightsScreen() {
  const theme = useTheme();
  const {
    data,
    cycleSchedule,
    year,
    month,
    shiftMonth,
    jumpToDate,
    setActiveTab,
    toggleInsightsDrawer,
    showToast,
  } = useApp();
  const [searchQuery, setSearchQuery] = useState("");
  const [posterOpen, setPosterOpen] = useState(false);

  const insights = useMemo(
    () => computeMonthlyInsights(data.entries, year, month),
    [data.entries, year, month]
  );

  const searchResults = useMemo(
    () => searchMoodEntries(data.entries, searchQuery),
    [data.entries, searchQuery]
  );

  const topMoodDef = insights.topMood ? MOOD_MAP[insights.topMood] : null;

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.title, { color: theme.textPrimary }]}>마음 리포트</Text>
          <Text style={[styles.subtitle, { color: theme.textMuted }]}>
            {year}년 {month}월의 감정 흐름
          </Text>
        </View>
        <View style={styles.monthNav}>
          <Pressable
            accessibilityLabel="이전 달 리포트"
            onPress={() => shiftMonth(-1)}
            style={[styles.navBtn, { backgroundColor: theme.subtle }]}
          >
            <ChevronLeftIcon size={16} color={theme.textSecondary} />
          </Pressable>
          <Text style={[styles.monthNavLabel, { color: theme.textPrimary }]}>
            {month}월
          </Text>
          <Pressable
            accessibilityLabel="다음 달 리포트"
            onPress={() => shiftMonth(1)}
            style={[styles.navBtn, { backgroundColor: theme.subtle }]}
          >
            <ChevronRightIcon size={16} color={theme.textSecondary} />
          </Pressable>
        </View>
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={() => setPosterOpen(true)}
        style={[
          styles.posterCard,
          { backgroundColor: theme.primarySoft, borderColor: theme.border },
        ]}
      >
        <View style={styles.posterCardBody}>
          <Text style={[styles.posterCardTitle, { color: theme.primary }]}>
            한 달 마음 포스터 만들기
          </Text>
          <Text style={[styles.posterCardSub, { color: theme.textSecondary }]}>
            {year}년 {month}월 조약돌 달력을 이미지로 저장 · 공유해요
          </Text>
        </View>
        <View style={[styles.posterPill, { backgroundColor: theme.primary }]}>
          <Text style={styles.posterPillText}>열기</Text>
        </View>
      </Pressable>

      <View
        style={[
          styles.card,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>기록 검색</Text>
        <View
          style={[
            styles.searchBox,
            { backgroundColor: theme.subtle, borderColor: theme.border },
          ]}
        >
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="메모, 태그(#산책), 감정으로 검색"
            placeholderTextColor={theme.textMuted}
            returnKeyType="search"
            style={[styles.searchInput, { color: theme.textPrimary }]}
          />
          {searchQuery.length > 0 && (
            <Pressable
              accessibilityLabel="검색어 지우기"
              hitSlop={6}
              onPress={() => setSearchQuery("")}
            >
              <CloseIcon size={14} color={theme.textMuted} />
            </Pressable>
          )}
        </View>
        {searchQuery.trim().length > 0 && (
          searchResults.length > 0 ? (
            <View style={styles.searchResultList}>
              <Text style={[styles.resultCount, { color: theme.textMuted }]}>
                검색 결과 {searchResults.length}건 · 탭하면 달력으로 이동해요
              </Text>
              {searchResults.slice(0, 8).map((item) => {
                const def = MOOD_MAP[item.entry.mood];
                const preview =
                  item.entry.memo ||
                  item.entry.goodThing ||
                  item.entry.tags.map((t) => `#${t}`).join(" ");
                return (
                  <Pressable
                    key={item.dateKey}
                    onPress={() => {
                      jumpToDate(item.dateKey);
                      setActiveTab("calendar");
                    }}
                    style={[styles.searchRow, { backgroundColor: theme.subtle }]}
                  >
                    <OrganicPebble mood={item.entry.mood} size="xs" />
                    <View style={styles.searchRowBody}>
                      <View style={styles.searchRowTop}>
                        <Text style={[styles.searchDate, { color: theme.textPrimary }]}>
                          {item.dateKey}
                        </Text>
                        <Text style={[styles.searchMood, { color: theme.textSecondary }]}>
                          {def.label}
                        </Text>
                      </View>
                      {preview ? (
                        <Text
                          numberOfLines={1}
                          style={[styles.searchPreview, { color: theme.textMuted }]}
                        >
                          {preview}
                        </Text>
                      ) : null}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          ) : (
            <Text style={[styles.emptyText, { color: theme.textMuted }]}>
              일치하는 기록이 없어요. 다른 키워드로 찾아보세요.
            </Text>
          )
        )}
      </View>

      <View style={styles.statGrid}>
        <View
          style={[
            styles.statCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.statLabel, { color: theme.textMuted }]}>기록한 날</Text>
          <Text style={[styles.statValue, { color: theme.textPrimary }]}>
            {insights.totalLogged}일
          </Text>
          <Text style={[styles.statSub, { color: theme.textSecondary }]}>
            {month}월 마음 발자취
          </Text>
        </View>

        <View
          style={[
            styles.statCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.statLabel, { color: theme.textMuted }]}>
            가장 많았던 마음
          </Text>
          <View style={styles.topMoodRow}>
            {topMoodDef ? (
              <>
                <OrganicPebble mood={topMoodDef.id} size="sm" />
                <Text style={[styles.statValue, { color: theme.textPrimary }]}>
                  {topMoodDef.label}
                </Text>
              </>
            ) : (
              <Text style={[styles.statValue, { color: theme.textPrimary }]}>-</Text>
            )}
          </View>
          <Text style={[styles.statSub, { color: theme.textSecondary }]}>
            {topMoodDef
              ? `${insights.topMoodPct}% 비중`
              : "기록을 시작해보세요"}
          </Text>
        </View>
      </View>

      <View
        style={[
          styles.card,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>감정 분포</Text>
        <View style={styles.distList}>
          {insights.distribution.map((row) => {
            const def = MOOD_MAP[row.mood];
            return (
              <View key={row.mood} style={styles.distRow}>
                <View style={styles.distLbl}>
                  <OrganicPebble mood={row.mood} size="xs" />
                  <Text style={[styles.distName, { color: theme.textSecondary }]}>
                    {def.label}
                  </Text>
                </View>
                <View style={[styles.track, { backgroundColor: theme.subtle }]}>
                  <View
                    style={[
                      styles.fill,
                      {
                        width: `${row.pct}%`,
                        backgroundColor: def.hex,
                      },
                    ]}
                  />
                </View>
                <Text style={[styles.pctText, { color: theme.textSecondary }]}>
                  {row.pct}%
                </Text>
              </View>
            );
          })}
        </View>
      </View>

      <View
        style={[
          styles.card,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>
          태그별 마음 패턴
        </Text>
        {insights.tagPatterns.length > 0 ? (
          <>
            <View style={[styles.quoteBox, { backgroundColor: theme.primarySoft }]}>
              <OrganicPebble mood={insights.tagPatterns[0].dominantMood} size="xs" />
              <Text style={[styles.quoteText, { color: theme.textPrimary }]}>
                #{insights.tagPatterns[0].tag} 태그가 함께한 날은 주로 '
                {MOOD_MAP[insights.tagPatterns[0].dominantMood].label}' 감정이 많았어요.
              </Text>
            </View>
            <View style={styles.patternList}>
              {insights.tagPatterns.map((item) => (
                <View
                  key={item.tag}
                  style={[styles.patternRow, { backgroundColor: theme.subtle }]}
                >
                  <Text style={[styles.patternTag, { color: theme.textPrimary }]}>
                    #{item.tag} · {item.count}회
                  </Text>
                  <View style={styles.patternRight}>
                    <OrganicPebble mood={item.dominantMood} size="xs" />
                    <Text
                      style={[styles.patternMood, { color: theme.textSecondary }]}
                    >
                      {MOOD_MAP[item.dominantMood].label} 우세
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </>
        ) : (
          <Text style={[styles.emptyText, { color: theme.textMuted }]}>
            태그와 함께 기록하면 나만의 패턴을 찾아드려요.
          </Text>
        )}
      </View>

      {/* Discreet collapsible cycle insight drawer */}
      {cycleSchedule.enabled && cycleSchedule.latestStart ? (
        !data.cycle.insightsCycleOpen ? (
          <Pressable
            onPress={toggleInsightsDrawer}
            style={[
              styles.drawerBtn,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <Text style={[styles.drawerTitle, { color: theme.textPrimary }]}>
              🌙 내 몸의 리듬 보기
            </Text>
            <Text style={[styles.drawerHint, { color: theme.textMuted }]}>
              탭해서 열기
            </Text>
          </Pressable>
        ) : (
          <View
            style={[
              styles.card,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <View style={styles.cardHeadRow}>
              <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>
                주기와 마음의 흐름
              </Text>
              <Pressable
                onPress={toggleInsightsDrawer}
                style={[styles.foldBtn, { backgroundColor: theme.subtle }]}
              >
                <Text style={[styles.foldText, { color: theme.textSecondary }]}>
                  접기
                </Text>
              </Pressable>
            </View>
            <View style={styles.cycleGrid}>
              <View style={[styles.cycleBox, { backgroundColor: theme.subtle }]}>
                <Text style={[styles.cycleLbl, { color: theme.textMuted }]}>
                  직전 생리일
                </Text>
                <Text style={[styles.cycleVal, { color: theme.cyclePeriodInk }]}>
                  {formatMonthDay(cycleSchedule.latestStart)}
                </Text>
              </View>
              <View style={[styles.cycleBox, { backgroundColor: theme.subtle }]}>
                <Text style={[styles.cycleLbl, { color: theme.textMuted }]}>
                  예상 배란일
                </Text>
                <Text style={[styles.cycleVal, { color: theme.cycleOvulationInk }]}>
                  {formatMonthDay(cycleSchedule.currentOvulation)}
                </Text>
              </View>
              <View style={[styles.cycleBox, { backgroundColor: theme.subtle }]}>
                <Text style={[styles.cycleLbl, { color: theme.textMuted }]}>
                  다음 예상일
                </Text>
                <Text style={[styles.cycleVal, { color: theme.cyclePeriodInk }]}>
                  {formatMonthDay(cycleSchedule.nextPeriodStart)}
                </Text>
              </View>
            </View>
            <View
              style={[
                styles.quoteBox,
                { backgroundColor: theme.cyclePeriodSoft },
              ]}
            >
              <Text style={[styles.quoteText, { color: theme.cyclePeriodInk }]}>
                {cycleSchedule.daysUntilNextPeriod >= 0 &&
                cycleSchedule.daysUntilNextPeriod <= 7
                  ? `다음 생리가 ${cycleSchedule.daysUntilNextPeriod}일 남았어요. 컨디션이 예민해질 수 있는 시기니 미리 따뜻한 쉼을 챙겨보세요.`
                  : `가임기(${formatMonthDay(cycleSchedule.fertileStart)}~${formatMonthDay(cycleSchedule.fertileEnd)})와 감정 변화를 나란히 살펴볼 수 있어요.`}
              </Text>
            </View>
          </View>
        )
      ) : null}

      <MonthlyPosterModal
        visible={posterOpen}
        entries={data.entries}
        year={year}
        month={month}
        defaultMode={data.settings.theme}
        onClose={() => setPosterOpen(false)}
        onToast={showToast}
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
  title: {
    fontSize: 22,
    fontWeight: "700",
    letterSpacing: -0.4,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  monthNav: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  navBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  monthNavLabel: {
    fontSize: 13.5,
    fontWeight: "700",
    minWidth: 32,
    textAlign: "center",
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: RADII.pill,
    borderWidth: 1,
    paddingHorizontal: 13,
    paddingVertical: 8,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    padding: 0,
  },
  searchResultList: {
    gap: 7,
  },
  resultCount: {
    fontSize: 11.5,
    fontWeight: "600",
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: RADII.sm,
    paddingVertical: 9,
    paddingHorizontal: 12,
  },
  searchRowBody: {
    flex: 1,
    gap: 2,
  },
  searchRowTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  searchDate: {
    fontSize: 12,
    fontWeight: "700",
  },
  searchMood: {
    fontSize: 11.5,
    fontWeight: "600",
  },
  searchPreview: {
    fontSize: 12,
  },
  posterCard: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    paddingVertical: 14,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  posterCardBody: {
    flex: 1,
    gap: 2,
  },
  posterCardTitle: {
    fontSize: 14,
    fontWeight: "700",
  },
  posterCardSub: {
    fontSize: 11.5,
  },
  posterPill: {
    paddingVertical: 6,
    paddingHorizontal: 13,
    borderRadius: RADII.pill,
  },
  posterPillText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
  subtitle: {
    fontSize: 12.5,
    marginTop: 1,
  },
  statGrid: {
    flexDirection: "row",
    gap: 10,
  },
  statCard: {
    flex: 1,
    borderRadius: RADII.md,
    borderWidth: 1,
    padding: 14,
    gap: 4,
  },
  statLabel: {
    fontSize: 11.5,
    fontWeight: "600",
  },
  statValue: {
    fontSize: 22,
    fontWeight: "700",
  },
  topMoodRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  statSub: {
    fontSize: 11.5,
  },
  card: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: 16,
    gap: 13,
  },
  cardHeadRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "700",
  },
  distList: {
    gap: 11,
  },
  distRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  distLbl: {
    width: 58,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  distName: {
    fontSize: 12.5,
    fontWeight: "600",
  },
  track: {
    flex: 1,
    height: 10,
    borderRadius: 5,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: 5,
  },
  pctText: {
    width: 36,
    textAlign: "right",
    fontSize: 12,
    fontWeight: "700",
  },
  quoteBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 9,
    borderRadius: RADII.md,
    padding: 12,
  },
  quoteText: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 19,
  },
  patternList: {
    gap: 8,
  },
  patternRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: RADII.sm,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  patternTag: {
    fontSize: 12.5,
    fontWeight: "700",
  },
  patternRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  patternMood: {
    fontSize: 12,
    fontWeight: "600",
  },
  emptyText: {
    fontSize: 12.5,
  },
  drawerBtn: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    paddingVertical: 15,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  drawerTitle: {
    fontSize: 14,
    fontWeight: "700",
  },
  drawerHint: {
    fontSize: 12,
    fontWeight: "600",
  },
  foldBtn: {
    paddingVertical: 5,
    paddingHorizontal: 11,
    borderRadius: RADII.pill,
  },
  foldText: {
    fontSize: 11.5,
    fontWeight: "600",
  },
  cycleGrid: {
    flexDirection: "row",
    gap: 8,
  },
  cycleBox: {
    flex: 1,
    borderRadius: RADII.sm,
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: "center",
    gap: 3,
  },
  cycleLbl: {
    fontSize: 10.5,
    fontWeight: "600",
  },
  cycleVal: {
    fontSize: 13.5,
    fontWeight: "700",
  },
});
