import React, { useEffect, useMemo, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { AppText as Text } from "../../components/AppText";
import { BrandLogo } from "../../components/BrandLogo";
import { CloseIcon } from "../../components/Icons";
import {
  clampCycleLength,
  clampPeriodLength,
  computeCycleSchedule,
  MAX_CYCLE_LENGTH,
  MAX_PERIOD_LENGTH,
  MIN_CYCLE_LENGTH,
  MIN_PERIOD_LENGTH,
} from "../../domain/cycle";
import {
  addDaysToKey,
  formatMonthDay,
  isValidDateKey,
} from "../../domain/dateUtils";
import { useApp } from "../../store/AppContext";
import { useTheme } from "../../theme/ThemeContext";
import { RADII } from "../../theme/tokens";

export function CycleOnboardingModal() {
  const theme = useTheme();
  const {
    todayKey,
    data,
    cycleModalStep,
    closeCycleModal,
    setCycleModalStep,
    saveCycle,
    declineCycle,
    resetToSample,
    showToast,
  } = useApp();

  const [lastStart, setLastStart] = useState(todayKey);
  const [cycleLen, setCycleLen] = useState(28);
  const [periodLen, setPeriodLen] = useState(5);

  useEffect(() => {
    if (!cycleModalStep) return;
    const sorted = data.cycle.loggedStarts.slice().sort();
    const latest = sorted[sorted.length - 1] ?? addDaysToKey(todayKey, -21);
    setLastStart(latest);
    setCycleLen(data.cycle.cycleLength);
    setPeriodLen(data.cycle.periodLength);
  }, [cycleModalStep, data.cycle, todayKey]);

  const validStart = isValidDateKey(lastStart);
  const preview = useMemo(
    () =>
      validStart
        ? computeCycleSchedule(
            {
              enabled: true,
              peekOpen: true,
              insightsCycleOpen: false,
              loggedStarts: [lastStart],
              cycleLength: cycleLen,
              periodLength: periodLen,
              onboardingCompleted: true,
            },
            todayKey
          )
        : null,
    [validStart, lastStart, cycleLen, periodLen, todayKey]
  );

  if (!cycleModalStep) return null;

  const shiftStart = (delta: number) => {
    const base = isValidDateKey(lastStart) ? lastStart : todayKey;
    setLastStart(addDaysToKey(base, delta));
  };

  const handleSave = () => {
    if (!isValidDateKey(lastStart)) {
      showToast("YYYY-MM-DD 형식으로 날짜를 입력해 주세요");
      return;
    }
    saveCycle({
      lastStart,
      cycleLength: cycleLen,
      periodLength: periodLen,
    });
  };

  return (
    <Modal visible transparent animationType="fade" onRequestClose={closeCycleModal}>
      <View style={styles.backdrop}>
        <Pressable style={styles.scrim} onPress={closeCycleModal} />
        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.content}
          >
            {cycleModalStep === "optin" ? (
              <>
                <View style={styles.head}>
                  <View style={styles.welcomeBrand}>
                    <BrandLogo size="md" />
                    <View style={{ flex: 1 }}>
                      <View
                        style={[
                          styles.eyebrowPill,
                          { backgroundColor: theme.cyclePeriodSoft },
                        ]}
                      >
                        <Text
                          style={[
                            styles.eyebrowText,
                            { color: theme.cyclePeriodInk },
                          ]}
                        >
                          선택 설정 · 언제든 변경 가능
                        </Text>
                      </View>
                      <Text style={[styles.title, { color: theme.textPrimary }]}>
                        마음결 시작 설정
                      </Text>
                    </View>
                  </View>
                  <Pressable
                    onPress={closeCycleModal}
                    style={[styles.closeBtn, { backgroundColor: theme.subtle }]}
                  >
                    <CloseIcon size={15} color={theme.textSecondary} />
                  </Pressable>
                </View>

                <Text style={[styles.desc, { color: theme.textSecondary }]}>
                  혹시 여성이신가요? 원하신다면 생리 일정과 배란일, 다음 예상 생리일도
                  평소엔 숨겨둔 채 🌙 버튼으로 필요할 때만 볼 수 있게 해드릴게요.
                </Text>

                <Pressable
                  onPress={() => setCycleModalStep("config")}
                  style={[
                    styles.choiceCard,
                    {
                      backgroundColor: theme.cyclePeriodSoft,
                      borderColor: theme.cyclePeriod,
                    },
                  ]}
                >
                  <Text style={[styles.choiceTitle, { color: theme.textPrimary }]}>
                    네, 여성이고 월경 주기도 기록할래요
                  </Text>
                  <Text style={[styles.choiceSub, { color: theme.textSecondary }]}>
                    직전 생리일 입력 → 배란일·다음 생리일 자동 계산
                  </Text>
                </Pressable>

                <Pressable
                  onPress={declineCycle}
                  style={[
                    styles.choiceCard,
                    { backgroundColor: theme.subtle, borderColor: theme.border },
                  ]}
                >
                  <Text style={[styles.choiceTitle, { color: theme.textPrimary }]}>
                    괜찮아요, 감정 달력만 쓸래요
                  </Text>
                  <Text style={[styles.choiceSub, { color: theme.textSecondary }]}>
                    주기 관련 표시 없이 감정·취향 기록만 깔끔하게 사용
                  </Text>
                </Pressable>

                <Text style={[styles.disclaimer, { color: theme.textMuted }]}>
                  모든 기록은 기기 안에만 안전하게 저장되며, 설정에서 언제든 켜고 끌 수 있어요.
                </Text>

                {Object.keys(data.entries).length === 0 && (
                  <Pressable
                    onPress={resetToSample}
                    style={[styles.sampleLinkBtn, { backgroundColor: theme.primarySoft }]}
                  >
                    <Text style={[styles.sampleLinkText, { color: theme.primary }]}>
                      샘플 기록으로 먼저 둘러보기
                    </Text>
                  </Pressable>
                )}
              </>
            ) : (
              <>
                <View style={styles.head}>
                  <View style={{ flex: 1 }}>
                    <View
                      style={[
                        styles.eyebrowPill,
                        { backgroundColor: theme.cyclePeriodSoft },
                      ]}
                    >
                      <Text
                        style={[
                          styles.eyebrowText,
                          { color: theme.cyclePeriodInk },
                        ]}
                      >
                        주기 계산 설정
                      </Text>
                    </View>
                    <Text style={[styles.title, { color: theme.textPrimary }]}>
                      직전 생리일과 주기를 알려주세요
                    </Text>
                  </View>
                  <Pressable
                    onPress={closeCycleModal}
                    style={[styles.closeBtn, { backgroundColor: theme.subtle }]}
                  >
                    <CloseIcon size={15} color={theme.textSecondary} />
                  </Pressable>
                </View>

                <View>
                  <Text style={[styles.fieldLbl, { color: theme.textSecondary }]}>
                    직전 생리 시작일 (YYYY-MM-DD)
                  </Text>
                  <TextInput
                    value={lastStart}
                    onChangeText={setLastStart}
                    placeholder="2026-12-02"
                    placeholderTextColor={theme.textMuted}
                    maxLength={10}
                    style={[
                      styles.dateInput,
                      {
                        backgroundColor: theme.subtle,
                        borderColor: validStart ? theme.border : theme.moods.heavy.main,
                        color: theme.textPrimary,
                      },
                    ]}
                  />
                  <View style={styles.dateQuickRow}>
                    <Pressable
                      onPress={() => shiftStart(-7)}
                      style={[styles.dateChip, { backgroundColor: theme.subtle }]}
                    >
                      <Text style={[styles.dateChipText, { color: theme.textSecondary }]}>
                        -7일
                      </Text>
                    </Pressable>
                    <Pressable
                      onPress={() => shiftStart(-1)}
                      style={[styles.dateChip, { backgroundColor: theme.subtle }]}
                    >
                      <Text style={[styles.dateChipText, { color: theme.textSecondary }]}>
                        -1일
                      </Text>
                    </Pressable>
                    <Pressable
                      onPress={() => setLastStart(todayKey)}
                      style={[styles.dateChip, { backgroundColor: theme.primarySoft }]}
                    >
                      <Text style={[styles.dateChipText, { color: theme.primary }]}>
                        오늘
                      </Text>
                    </Pressable>
                    <Pressable
                      onPress={() => shiftStart(1)}
                      style={[styles.dateChip, { backgroundColor: theme.subtle }]}
                    >
                      <Text style={[styles.dateChipText, { color: theme.textSecondary }]}>
                        +1일
                      </Text>
                    </Pressable>
                  </View>
                </View>

                <View style={styles.stepperGrid}>
                  <View style={[styles.stepperBox, { backgroundColor: theme.subtle }]}>
                    <Text style={[styles.stepperLbl, { color: theme.textSecondary }]}>
                      평균 주기
                    </Text>
                    <View style={styles.stepperRow}>
                      <Pressable
                        onPress={() =>
                          setCycleLen((v) =>
                            Math.max(MIN_CYCLE_LENGTH, clampCycleLength(v - 1))
                          )
                        }
                        style={[
                          styles.stepperBtn,
                          { backgroundColor: theme.surface, borderColor: theme.border },
                        ]}
                      >
                        <Text style={[styles.stepperBtnText, { color: theme.textPrimary }]}>
                          -
                        </Text>
                      </Pressable>
                      <Text style={[styles.stepperVal, { color: theme.textPrimary }]}>
                        {cycleLen}일
                      </Text>
                      <Pressable
                        onPress={() =>
                          setCycleLen((v) =>
                            Math.min(MAX_CYCLE_LENGTH, clampCycleLength(v + 1))
                          )
                        }
                        style={[
                          styles.stepperBtn,
                          { backgroundColor: theme.surface, borderColor: theme.border },
                        ]}
                      >
                        <Text style={[styles.stepperBtnText, { color: theme.textPrimary }]}>
                          +
                        </Text>
                      </Pressable>
                    </View>
                  </View>

                  <View style={[styles.stepperBox, { backgroundColor: theme.subtle }]}>
                    <Text style={[styles.stepperLbl, { color: theme.textSecondary }]}>
                      평균 생리 기간
                    </Text>
                    <View style={styles.stepperRow}>
                      <Pressable
                        onPress={() =>
                          setPeriodLen((v) =>
                            Math.max(MIN_PERIOD_LENGTH, clampPeriodLength(v - 1))
                          )
                        }
                        style={[
                          styles.stepperBtn,
                          { backgroundColor: theme.surface, borderColor: theme.border },
                        ]}
                      >
                        <Text style={[styles.stepperBtnText, { color: theme.textPrimary }]}>
                          -
                        </Text>
                      </Pressable>
                      <Text style={[styles.stepperVal, { color: theme.textPrimary }]}>
                        {periodLen}일
                      </Text>
                      <Pressable
                        onPress={() =>
                          setPeriodLen((v) =>
                            Math.min(MAX_PERIOD_LENGTH, clampPeriodLength(v + 1))
                          )
                        }
                        style={[
                          styles.stepperBtn,
                          { backgroundColor: theme.surface, borderColor: theme.border },
                        ]}
                      >
                        <Text style={[styles.stepperBtnText, { color: theme.textPrimary }]}>
                          +
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                </View>

                <View
                  style={[
                    styles.previewBox,
                    { backgroundColor: theme.canvas, borderColor: theme.border },
                  ]}
                >
                  <View style={styles.previewRow}>
                    <Text style={[styles.previewLbl, { color: theme.textSecondary }]}>
                      예상 배란일 · 가임기
                    </Text>
                    <Text style={[styles.previewVal, { color: theme.cycleOvulationInk }]}>
                      {preview
                        ? `${formatMonthDay(preview.currentOvulation)} (${formatMonthDay(preview.fertileStart)}~${formatMonthDay(preview.fertileEnd)})`
                        : "날짜 확인"}
                    </Text>
                  </View>
                  <View style={styles.previewRow}>
                    <Text style={[styles.previewLbl, { color: theme.textSecondary }]}>
                      다음 예상 생리일
                    </Text>
                    <Text style={[styles.previewVal, { color: theme.cyclePeriodInk }]}>
                      {preview
                        ? `${formatMonthDay(preview.nextPeriodStart)} (${
                            preview.daysUntilNextPeriod === 0
                              ? "D-Day"
                              : `D-${preview.daysUntilNextPeriod}`
                          })`
                        : "날짜 확인"}
                    </Text>
                  </View>
                </View>

                <Text style={[styles.disclaimer, { color: theme.textMuted }]}>
                  평균 주기를 바탕으로 계산한 예상일이며, 의학적 진단·피임 목적은 아닙니다.
                </Text>

                <View style={styles.actions}>
                  <Pressable
                    onPress={() => setCycleModalStep("optin")}
                    style={[
                      styles.ghostBtn,
                      { borderColor: theme.border },
                    ]}
                  >
                    <Text style={[styles.ghostText, { color: theme.textSecondary }]}>
                      이전
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={handleSave}
                    style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
                  >
                    <Text style={styles.primaryText}>달력에 반영하기</Text>
                  </Pressable>
                </View>
              </>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  scrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(34, 30, 26, 0.48)",
  },
  card: {
    width: "100%",
    maxWidth: 400,
    maxHeight: "88%",
    borderRadius: 26,
    borderWidth: 1,
    padding: 20,
  },
  content: {
    gap: 14,
  },
  head: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 8,
  },
  welcomeBrand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  sampleLinkBtn: {
    paddingVertical: 10,
    borderRadius: RADII.pill,
    alignItems: "center",
  },
  sampleLinkText: {
    fontSize: 12.5,
    fontWeight: "700",
  },
  eyebrowPill: {
    alignSelf: "flex-start",
    paddingVertical: 3,
    paddingHorizontal: 9,
    borderRadius: RADII.pill,
    marginBottom: 6,
  },
  eyebrowText: {
    fontSize: 11,
    fontWeight: "700",
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
  },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  desc: {
    fontSize: 13.5,
    lineHeight: 20,
  },
  choiceCard: {
    borderRadius: RADII.md,
    borderWidth: 1.5,
    padding: 14,
    gap: 3,
  },
  choiceTitle: {
    fontSize: 14,
    fontWeight: "700",
  },
  choiceSub: {
    fontSize: 12,
  },
  fieldLbl: {
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 6,
  },
  dateInput: {
    borderRadius: RADII.md,
    borderWidth: 1.5,
    paddingHorizontal: 13,
    paddingVertical: 10,
    fontSize: 15,
    fontWeight: "700",
  },
  dateQuickRow: {
    flexDirection: "row",
    gap: 6,
    marginTop: 8,
  },
  dateChip: {
    paddingVertical: 5,
    paddingHorizontal: 11,
    borderRadius: RADII.pill,
  },
  dateChipText: {
    fontSize: 11.5,
    fontWeight: "700",
  },
  stepperGrid: {
    flexDirection: "row",
    gap: 10,
  },
  stepperBox: {
    flex: 1,
    borderRadius: RADII.md,
    padding: 10,
    alignItems: "center",
    gap: 8,
  },
  stepperLbl: {
    fontSize: 11.5,
    fontWeight: "700",
  },
  stepperRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
  },
  stepperBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  stepperBtnText: {
    fontSize: 16,
    fontWeight: "700",
    lineHeight: 19,
  },
  stepperVal: {
    fontSize: 14.5,
    fontWeight: "700",
  },
  previewBox: {
    borderRadius: RADII.md,
    borderWidth: 1,
    padding: 12,
    gap: 8,
  },
  previewRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
  },
  previewLbl: {
    fontSize: 12,
    fontWeight: "600",
  },
  previewVal: {
    fontSize: 12.5,
    fontWeight: "700",
  },
  disclaimer: {
    fontSize: 11,
    lineHeight: 16,
    textAlign: "center",
  },
  actions: {
    flexDirection: "row",
    gap: 8,
  },
  ghostBtn: {
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  ghostText: {
    fontSize: 13.5,
    fontWeight: "600",
  },
  primaryBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: RADII.pill,
    alignItems: "center",
  },
  primaryText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
});
