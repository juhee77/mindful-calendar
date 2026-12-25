import React, { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { AppText as Text } from "../../components/AppText";
import { ConfirmDialog } from "../../components/ConfirmDialog";
import { CloseIcon } from "../../components/Icons";
import { OrganicPebble } from "../../components/OrganicPebble";
import { formatKoreanDate } from "../../domain/dateUtils";
import { DEFAULT_TAGS, MOODS } from "../../domain/moods";
import type { MoodDraft, MoodId } from "../../domain/types";
import {
  MAX_GOOD_THING_LENGTH,
  MAX_MEMO_LENGTH,
  MAX_TAG_LENGTH,
} from "../../domain/validation";
import { useApp } from "../../store/AppContext";
import { useTheme } from "../../theme/ThemeContext";
import { RADII } from "../../theme/tokens";

export function CheckinSheetModal() {
  const theme = useTheme();
  const {
    data,
    checkinDate,
    checkinInitialMood,
    closeCheckin,
    saveMood,
    removeMood,
    addCustomTag,
    removeCustomTag,
    showToast,
  } = useApp();

  const [mood, setMood] = useState<MoodId>("calm");
  const [tags, setTags] = useState<string[]>([]);
  const [newTagText, setNewTagText] = useState("");
  const [goodThing, setGoodThing] = useState("");
  const [syncComfort, setSyncComfort] = useState(true);
  const [memo, setMemo] = useState("");
  const [isPeriodStart, setIsPeriodStart] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  useEffect(() => {
    if (!checkinDate) return;
    const existing = data.entries[checkinDate];
    setMood(checkinInitialMood ?? existing?.mood ?? "calm");
    setTags(existing ? [...existing.tags] : []);
    setNewTagText("");
    setGoodThing(existing?.goodThing ?? "");
    setSyncComfort(true);
    setMemo(existing?.memo ?? "");
    setIsPeriodStart(data.cycle.loggedStarts.includes(checkinDate));
    setConfirmDeleteOpen(false);
  }, [checkinDate, checkinInitialMood, data.entries, data.cycle.loggedStarts]);

  if (!checkinDate) return null;

  const customTags = data.settings.customTags ?? [];
  const allTags = [...DEFAULT_TAGS, ...customTags];
  const hasExisting = Boolean(data.entries[checkinDate]);
  const savedTastes = data.comforts.filter((c) => c.type === "taste");
  const showCycleOption = data.cycle.enabled && data.cycle.peekOpen;

  const handleAddTag = () => {
    const cleaned = newTagText.trim().replace(/^#+/, "").trim();
    const res = addCustomTag(newTagText);
    if (!res.ok) {
      if (res.error) showToast(res.error);
      return;
    }
    setTags((prev) => (prev.includes(cleaned) ? prev : [...prev, cleaned]));
    setNewTagText("");
  };

  const toggleTag = (tag: string) => {
    setTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSave = () => {
    const draft: MoodDraft = {
      mood,
      tags,
      goodThing,
      syncComfort,
      memo,
      isPeriodStart,
    };
    saveMood(checkinDate, draft);
  };

  return (
    <Modal
      visible
      transparent
      animationType="slide"
      onRequestClose={closeCheckin}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.backdrop}
      >
        <Pressable style={styles.scrim} onPress={closeCheckin} />
        <View
          style={[
            styles.sheet,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={[styles.handle, { backgroundColor: theme.borderStrong }]} />
          <View style={styles.header}>
            <View>
              <Text style={[styles.dateText, { color: theme.textMuted }]}>
                {formatKoreanDate(checkinDate)}
              </Text>
              <Text style={[styles.title, { color: theme.textPrimary }]}>
                오늘 마음은 어땠나요?
              </Text>
            </View>
            <Pressable
              onPress={closeCheckin}
              style={[styles.closeBtn, { backgroundColor: theme.subtle }]}
            >
              <CloseIcon size={16} color={theme.textSecondary} />
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.body}
          >
            <View>
              <Text style={[styles.sectionLbl, { color: theme.textSecondary }]}>
                감정 조약돌 선택 (필수)
              </Text>
              <View style={styles.moodGrid}>
                {MOODS.map((m) => {
                  const selected = mood === m.id;
                  return (
                    <Pressable
                      key={m.id}
                      onPress={() => setMood(m.id)}
                      style={[
                        styles.moodItem,
                        {
                          backgroundColor: selected
                            ? theme.primarySoft
                            : theme.subtle,
                          borderColor: selected ? theme.primary : "transparent",
                        },
                      ]}
                    >
                      <OrganicPebble mood={m.id} size="md" />
                      <Text style={[styles.moodLbl, { color: theme.textPrimary }]}>
                        {m.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View>
              <Text style={[styles.sectionLbl, { color: theme.textSecondary }]}>
                상황 태그 (선택 · 여러 개 가능)
              </Text>
              <View style={styles.tagsWrap}>
                {allTags.map((tag) => {
                  const active = tags.includes(tag);
                  const isCustom = customTags.includes(tag);
                  return (
                    <View
                      key={tag}
                      style={[
                        styles.tagPill,
                        {
                          backgroundColor: active
                            ? theme.primarySoft
                            : theme.subtle,
                          borderColor: active ? theme.primary : "transparent",
                        },
                      ]}
                    >
                      <Pressable onPress={() => toggleTag(tag)}>
                        <Text
                          style={[
                            styles.tagLbl,
                            { color: active ? theme.primary : theme.textSecondary },
                          ]}
                        >
                          #{tag}
                        </Text>
                      </Pressable>
                      {isCustom && (
                        <Pressable
                          accessibilityLabel={`${tag} 태그 삭제`}
                          hitSlop={6}
                          onPress={() => {
                            removeCustomTag(tag);
                            setTags((prev) => prev.filter((t) => t !== tag));
                          }}
                          style={styles.tagRemoveBtn}
                        >
                          <CloseIcon size={11} color={theme.textMuted} />
                        </Pressable>
                      )}
                    </View>
                  );
                })}
              </View>
              <View style={styles.addTagRow}>
                <TextInput
                  value={newTagText}
                  onChangeText={setNewTagText}
                  maxLength={MAX_TAG_LENGTH}
                  placeholder="나만의 태그 추가 (예: 카페, 반려동물)"
                  placeholderTextColor={theme.textMuted}
                  returnKeyType="done"
                  onSubmitEditing={handleAddTag}
                  style={[
                    styles.addTagInput,
                    {
                      backgroundColor: theme.subtle,
                      borderColor: theme.border,
                      color: theme.textPrimary,
                    },
                  ]}
                />
                <Pressable
                  onPress={handleAddTag}
                  style={[styles.addTagBtn, { backgroundColor: theme.primarySoft }]}
                >
                  <Text style={[styles.addTagBtnText, { color: theme.primary }]}>
                    추가
                  </Text>
                </Pressable>
              </View>
            </View>

            <View>
              <Text style={[styles.sectionLbl, { color: theme.textSecondary }]}>
                오늘 기분 좋아진 일 · 나를 편안하게 한 것 (선택)
              </Text>
              {savedTastes.length > 0 && (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.quickRow}
                >
                  {savedTastes.map((c) => (
                    <Pressable
                      key={c.id}
                      onPress={() => setGoodThing(c.text)}
                      style={[
                        styles.quickChip,
                        { backgroundColor: theme.accentSoft },
                      ]}
                    >
                      <Text style={[styles.quickChipText, { color: theme.accent }]}>
                        + {c.text}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
              )}
              <TextInput
                value={goodThing}
                onChangeText={setGoodThing}
                maxLength={MAX_GOOD_THING_LENGTH}
                placeholder="예: 따뜻한 차 한 잔, 퇴근길 노을 보기"
                placeholderTextColor={theme.textMuted}
                style={[
                  styles.input,
                  {
                    backgroundColor: theme.subtle,
                    borderColor: theme.border,
                    color: theme.textPrimary,
                  },
                ]}
              />
              <Pressable
                onPress={() => setSyncComfort((v) => !v)}
                style={styles.checkRow}
              >
                <View
                  style={[
                    styles.checkbox,
                    {
                      borderColor: syncComfort ? theme.primary : theme.borderStrong,
                      backgroundColor: syncComfort ? theme.primary : "transparent",
                    },
                  ]}
                >
                  {syncComfort && <Text style={styles.checkMark}>✓</Text>}
                </View>
                <Text style={[styles.checkLbl, { color: theme.textSecondary }]}>
                  나의 쉼표(취향) 보관함에도 함께 남기기
                </Text>
              </Pressable>
            </View>

            {showCycleOption && (
              <Pressable
                onPress={() => setIsPeriodStart((v) => !v)}
                style={[
                  styles.cycleCheckCard,
                  {
                    backgroundColor: theme.cyclePeriodSoft,
                    borderColor: theme.cyclePeriod,
                  },
                ]}
              >
                <View
                  style={[
                    styles.checkbox,
                    {
                      borderColor: theme.cyclePeriod,
                      backgroundColor: isPeriodStart
                        ? theme.cyclePeriod
                        : "transparent",
                    },
                  ]}
                >
                  {isPeriodStart && <Text style={styles.checkMark}>✓</Text>}
                </View>
                <Text
                  style={[
                    styles.cycleCheckText,
                    { color: theme.cyclePeriodInk },
                  ]}
                >
                  🌙 이 날을 리듬(생리) 시작일로 기록
                </Text>
              </Pressable>
            )}

            <View>
              <Text style={[styles.sectionLbl, { color: theme.textSecondary }]}>
                한 줄 메모 (선택)
              </Text>
              <TextInput
                value={memo}
                onChangeText={setMemo}
                maxLength={MAX_MEMO_LENGTH}
                multiline
                numberOfLines={2}
                placeholder="지금 떠오르는 마음을 짧게 남겨보세요"
                placeholderTextColor={theme.textMuted}
                style={[
                  styles.input,
                  styles.memoInput,
                  {
                    backgroundColor: theme.subtle,
                    borderColor: theme.border,
                    color: theme.textPrimary,
                  },
                ]}
              />
              <Text style={[styles.memoCount, { color: theme.textMuted }]}>
                {memo.length} / {MAX_MEMO_LENGTH}
              </Text>
            </View>
          </ScrollView>

          <View style={styles.footer}>
            {hasExisting && (
              <Pressable
                onPress={() => setConfirmDeleteOpen(true)}
                style={[
                  styles.deleteBtn,
                  { backgroundColor: theme.moods.heavy.soft },
                ]}
              >
                <Text
                  style={[styles.deleteText, { color: theme.moods.heavy.ink }]}
                >
                  삭제
                </Text>
              </Pressable>
            )}
            <Pressable
              onPress={handleSave}
              style={[styles.saveBtn, { backgroundColor: theme.primary }]}
            >
              <Text style={styles.saveText}>마음 담기</Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>

      <ConfirmDialog
        visible={confirmDeleteOpen}
        title="이 날의 기록을 삭제할까요?"
        message="삭제한 감정 조약돌과 메모는 되돌릴 수 없어요."
        confirmLabel="삭제"
        destructive
        onCancel={() => setConfirmDeleteOpen(false)}
        onConfirm={() => {
          setConfirmDeleteOpen(false);
          removeMood(checkinDate);
        }}
      />
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: "flex-end",
  },
  scrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(34, 30, 26, 0.45)",
  },
  sheet: {
    maxHeight: "88%",
    borderTopLeftRadius: RADII.sheet,
    borderTopRightRadius: RADII.sheet,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 26,
    borderTopWidth: 1,
    gap: 12,
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  dateText: {
    fontSize: 12,
    fontWeight: "600",
  },
  title: {
    fontSize: 18.5,
    fontWeight: "700",
    marginTop: 2,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  body: {
    gap: 16,
    paddingBottom: 6,
  },
  sectionLbl: {
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 8,
  },
  moodGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  moodItem: {
    width: "31%",
    alignItems: "center",
    paddingVertical: 12,
    borderRadius: RADII.md,
    borderWidth: 1.5,
    gap: 6,
  },
  moodLbl: {
    fontSize: 12.5,
    fontWeight: "600",
  },
  tagsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 7,
  },
  tagPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  tagRemoveBtn: {
    marginLeft: 1,
    padding: 1,
  },
  addTagRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginTop: 9,
  },
  addTagInput: {
    flex: 1,
    borderRadius: RADII.pill,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7,
    fontSize: 12.5,
  },
  addTagBtn: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: RADII.pill,
  },
  addTagBtnText: {
    fontSize: 12.5,
    fontWeight: "700",
  },
  tagLbl: {
    fontSize: 12.5,
    fontWeight: "600",
  },
  quickRow: {
    gap: 6,
    paddingBottom: 8,
  },
  quickChip: {
    paddingVertical: 5,
    paddingHorizontal: 11,
    borderRadius: RADII.pill,
  },
  quickChipText: {
    fontSize: 11.5,
    fontWeight: "600",
  },
  input: {
    borderRadius: RADII.md,
    borderWidth: 1,
    paddingHorizontal: 13,
    paddingVertical: 10,
    fontSize: 13.5,
  },
  memoInput: {
    minHeight: 62,
    textAlignVertical: "top",
  },
  memoCount: {
    fontSize: 11,
    textAlign: "right",
    marginTop: 4,
  },
  checkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 8,
  },
  checkbox: {
    width: 17,
    height: 17,
    borderRadius: 5,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  checkMark: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "800",
    lineHeight: 13,
  },
  checkLbl: {
    fontSize: 12,
    fontWeight: "600",
  },
  cycleCheckCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    borderRadius: RADII.md,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 13,
  },
  cycleCheckText: {
    fontSize: 12.5,
    fontWeight: "700",
  },
  footer: {
    flexDirection: "row",
    gap: 8,
    paddingTop: 4,
  },
  deleteBtn: {
    paddingVertical: 13,
    paddingHorizontal: 18,
    borderRadius: RADII.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  deleteText: {
    fontSize: 14,
    fontWeight: "700",
  },
  saveBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: RADII.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  saveText: {
    color: "#FFFFFF",
    fontSize: 14.5,
    fontWeight: "700",
  },
});
