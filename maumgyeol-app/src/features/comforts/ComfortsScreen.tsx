import React, { useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { AppText as Text } from "../../components/AppText";
import { CloseIcon, StarIcon } from "../../components/Icons";
import { SegmentedControl } from "../../components/SegmentedControl";
import { formatDotDate } from "../../domain/dateUtils";
import type { ComfortFilter, ComfortType } from "../../domain/types";
import { MAX_COMFORT_LENGTH } from "../../domain/validation";
import { useApp } from "../../store/AppContext";
import { useTheme } from "../../theme/ThemeContext";
import { RADII } from "../../theme/tokens";

const TYPE_OPTIONS: readonly { readonly value: ComfortType; readonly label: string }[] = [
  { value: "taste", label: "편안한 취향" },
  { value: "moment", label: "기분 좋아진 일" },
];

const FILTER_OPTIONS: readonly { readonly value: ComfortFilter; readonly label: string }[] = [
  { value: "all", label: "전체" },
  { value: "taste", label: "편안한 취향" },
  { value: "moment", label: "기분 좋아진 일" },
  { value: "fav", label: "즐겨찾기" },
];

export function ComfortsScreen() {
  const theme = useTheme();
  const { data, addComfort, toggleComfortFav, removeComfort } = useApp();
  const [draftType, setDraftType] = useState<ComfortType>("taste");
  const [filter, setFilter] = useState<ComfortFilter>("all");
  const [text, setText] = useState("");

  const filtered = useMemo(
    () =>
      data.comforts.filter((item) => {
        if (filter === "taste") return item.type === "taste";
        if (filter === "moment") return item.type === "moment";
        if (filter === "fav") return item.favorite;
        return true;
      }),
    [data.comforts, filter]
  );

  const handleAdd = () => {
    if (addComfort(draftType, text)) {
      setText("");
    }
  };

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View>
        <Text style={[styles.title, { color: theme.textPrimary }]}>나의 쉼표</Text>
        <Text style={[styles.subtitle, { color: theme.textMuted }]}>
          나를 편안하게 하는 취향 · 기분 좋아진 일
        </Text>
      </View>

      <View
        style={[
          styles.composer,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <SegmentedControl
          options={TYPE_OPTIONS}
          value={draftType}
          onChange={setDraftType}
          fullWidth
        />
        <View style={styles.inputRow}>
          <TextInput
            value={text}
            onChangeText={setText}
            maxLength={MAX_COMFORT_LENGTH}
            onSubmitEditing={handleAdd}
            returnKeyType="done"
            placeholder={
              draftType === "taste"
                ? "나를 편안하게 하는 취향 적어두기"
                : "오늘 기분 좋아진 일 짧게 남기기"
            }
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
            onPress={handleAdd}
            style={[styles.addBtn, { backgroundColor: theme.primary }]}
          >
            <Text style={styles.addBtnText}>담기</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.filterRow}>
        {FILTER_OPTIONS.map((f) => {
          const active = filter === f.value;
          return (
            <Pressable
              key={f.value}
              onPress={() => setFilter(f.value)}
              style={[
                styles.filterChip,
                {
                  backgroundColor: active ? theme.primarySoft : theme.surface,
                  borderColor: active ? theme.primary : theme.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  { color: active ? theme.primary : theme.textSecondary },
                ]}
              >
                {f.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {filtered.length === 0 ? (
        <View
          style={[
            styles.emptyCard,
            { backgroundColor: theme.surface, borderColor: theme.borderStrong },
          ]}
        >
          <Text style={[styles.emptyText, { color: theme.textMuted }]}>
            아직 담긴 항목이 없어요. 위 입력창에 작은 쉼표를 남겨보세요.
          </Text>
        </View>
      ) : (
        <View style={styles.list}>
          {filtered.map((item) => {
            const isMoment = item.type === "moment";
            const stripeColor = isMoment ? theme.accent : theme.primary;
            return (
              <View
                key={item.id}
                style={[
                  styles.card,
                  { backgroundColor: theme.surface, borderColor: theme.border },
                ]}
              >
                <View style={[styles.stripe, { backgroundColor: stripeColor }]} />
                <View style={styles.cardBody}>
                  <View style={styles.metaRow}>
                    <View
                      style={[
                        styles.badge,
                        {
                          backgroundColor: isMoment
                            ? theme.accentSoft
                            : theme.primarySoft,
                        },
                      ]}
                    >
                      <Text style={[styles.badgeText, { color: stripeColor }]}>
                        {isMoment ? "기분 좋아진 일" : "편안한 취향"}
                      </Text>
                    </View>
                    <Text style={[styles.dateText, { color: theme.textMuted }]}>
                      {isMoment && item.date
                        ? formatDotDate(item.date)
                        : "언제든 꺼내보기"}
                    </Text>
                  </View>
                  <Text style={[styles.itemText, { color: theme.textPrimary }]}>
                    {item.text}
                  </Text>
                </View>

                <View style={styles.actions}>
                  <Pressable
                    accessibilityLabel={item.favorite ? "즐겨찾기 해제" : "즐겨찾기"}
                    onPress={() => toggleComfortFav(item.id)}
                    style={[
                      styles.iconBtn,
                      item.favorite && { backgroundColor: theme.starBg },
                    ]}
                  >
                    <StarIcon
                      size={16}
                      color={item.favorite ? theme.starActive : theme.textMuted}
                      filled={item.favorite}
                    />
                  </Pressable>
                  <Pressable
                    accessibilityLabel="삭제"
                    onPress={() => removeComfort(item.id)}
                    style={styles.iconBtn}
                  >
                    <CloseIcon size={14} color={theme.textMuted} />
                  </Pressable>
                </View>
              </View>
            );
          })}
        </View>
      )}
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
  subtitle: {
    fontSize: 12.5,
    marginTop: 1,
  },
  composer: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  input: {
    flex: 1,
    borderRadius: RADII.md,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13.5,
  },
  addBtn: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: RADII.pill,
  },
  addBtnText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
  filterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 7,
  },
  filterChip: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  filterText: {
    fontSize: 12,
    fontWeight: "600",
  },
  list: {
    gap: 10,
  },
  card: {
    borderRadius: RADII.md,
    borderWidth: 1,
    paddingVertical: 12,
    paddingRight: 10,
    paddingLeft: 14,
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 8,
    overflow: "hidden",
  },
  stripe: {
    position: "absolute",
    left: 0,
    top: 10,
    bottom: 10,
    width: 3.5,
    borderTopRightRadius: 4,
    borderBottomRightRadius: 4,
  },
  cardBody: {
    flex: 1,
    gap: 6,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    flexWrap: "wrap",
  },
  badge: {
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: RADII.pill,
  },
  badgeText: {
    fontSize: 10.5,
    fontWeight: "700",
  },
  dateText: {
    fontSize: 11,
    fontWeight: "500",
  },
  itemText: {
    fontSize: 13.5,
    fontWeight: "500",
    lineHeight: 20,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  iconBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyCard: {
    borderRadius: RADII.md,
    borderWidth: 1,
    borderStyle: "dashed",
    padding: 24,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 13,
    textAlign: "center",
  },
});
