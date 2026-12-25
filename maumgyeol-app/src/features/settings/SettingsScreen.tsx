import React, { useState } from "react";
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Switch,
  TextInput,
  View,
} from "react-native";
import { AppText as Text } from "../../components/AppText";
import { ConfirmDialog } from "../../components/ConfirmDialog";
import { CloseIcon } from "../../components/Icons";
import { SegmentedControl } from "../../components/SegmentedControl";
import { WidgetPreviewCard } from "../../components/WidgetPreviewCard";
import { formatMonthDay } from "../../domain/dateUtils";
import type { FontPreset } from "../../domain/types";
import { serializePersistedData } from "../../domain/validation";
import { useApp } from "../../store/AppContext";
import { useTheme } from "../../theme/ThemeContext";
import { RADII } from "../../theme/tokens";

type BackupMode = "export" | "import";

const BACKUP_TABS: readonly { readonly value: BackupMode; readonly label: string }[] = [
  { value: "export", label: "내보내기" },
  { value: "import", label: "가져오기(복원)" },
];

const FONT_OPTIONS: readonly { readonly value: FontPreset; readonly label: string }[] = [
  { value: "pretendard", label: "Pretendard" },
  { value: "gowun", label: "고운바탕" },
  { value: "system", label: "시스템" },
];

export function SettingsScreen() {
  const theme = useTheme();
  const {
    data,
    cycleSchedule,
    openCycleModal,
    setCycleFeatureEnabled,
    setThemeDark,
    setFontPreset,
    widgetSnapshot,
    handleDeepLink,
    toggleReminder,
    cycleReminderTime,
    toggleBiometric,
    resetToSample,
    resetToEmpty,
    importBackupJson,
    storageEngineLabel,
    showToast,
  } = useApp();
  const [exportOpen, setExportOpen] = useState(false);
  const [backupMode, setBackupMode] = useState<BackupMode>("export");
  const [importText, setImportText] = useState("");
  const [importError, setImportError] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<
    "resetEmpty" | "resetSample" | "restore" | null
  >(null);

  const exportJson = exportOpen ? serializePersistedData(data) : "";

  const executeRestore = () => {
    const res = importBackupJson(importText);
    if (!res.ok) {
      setImportError(res.error);
      return;
    }
    setImportError(null);
    setImportText("");
    setExportOpen(false);
  };

  const handleRestore = () => {
    const hasExisting =
      Object.keys(data.entries).length > 0 || data.comforts.length > 0;
    if (!importText.trim()) {
      setImportError("복원할 JSON 데이터를 붙여넣어 주세요.");
      return;
    }
    if (hasExisting) {
      setConfirmAction("restore");
      return;
    }
    executeRestore();
  };

  const handleCopyJson = async () => {
    if (Platform.OS === "web" && typeof navigator !== "undefined" && navigator.clipboard) {
      await navigator.clipboard.writeText(exportJson).catch(() => {});
      showToast("JSON 백업을 클립보드에 복사했어요");
      return;
    }
    try {
      await Share.share({
        message: exportJson,
        title: "마음결 데이터 백업 (JSON)",
      });
    } catch {
      showToast("공유 창을 열지 못했어요. 화면을 길게 눌러 복사해 주세요");
    }
  };

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View>
        <Text style={[styles.title, { color: theme.textPrimary }]}>설정</Text>
        <Text style={[styles.subtitle, { color: theme.textMuted }]}>
          내 속도에 맞게 다듬기
        </Text>
      </View>

      <View
        style={[
          styles.group,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <View style={[styles.row, { borderBottomColor: theme.border }]}>
          <View style={styles.rowInfo}>
            <Text style={[styles.rowTitle, { color: theme.textPrimary }]}>
              저녁 마음 알림
            </Text>
            <Text style={[styles.rowDesc, { color: theme.textMuted }]}>
              하루를 정리할 시간에 조용히 알려드려요
            </Text>
          </View>
          <Switch
            value={data.settings.reminderEnabled}
            onValueChange={toggleReminder}
            trackColor={{ false: theme.borderStrong, true: theme.primary }}
            thumbColor="#FFFFFF"
          />
        </View>
        <View style={styles.rowNoBorder}>
          <View style={styles.rowInfo}>
            <Text style={[styles.rowTitle, { color: theme.textPrimary }]}>
              알림 시간
            </Text>
            <Text style={[styles.rowDesc, { color: theme.textMuted }]}>
              탭해서 시간을 바꿔볼 수 있어요
            </Text>
          </View>
          <Pressable
            onPress={cycleReminderTime}
            style={[styles.pillBtn, { backgroundColor: theme.subtle }]}
          >
            <Text style={[styles.pillBtnText, { color: theme.primary }]}>
              {data.settings.reminderTime}
            </Text>
          </Pressable>
        </View>
      </View>

      <View
        style={[
          styles.group,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <View style={[styles.row, { borderBottomColor: theme.border }]}>
          <View style={styles.rowInfo}>
            <Text style={[styles.rowTitle, { color: theme.textPrimary }]}>
              Face ID / 생체인증 잠금
            </Text>
            <Text style={[styles.rowDesc, { color: theme.textMuted }]}>
              나만의 기록을 기기에서 안전하게 보호
            </Text>
          </View>
          <Switch
            value={data.settings.biometricEnabled}
            onValueChange={(v) => {
              toggleBiometric(v);
            }}
            trackColor={{ false: theme.borderStrong, true: theme.primary }}
            thumbColor="#FFFFFF"
          />
        </View>
        <View style={styles.rowNoBorder}>
          <View style={styles.rowInfo}>
            <Text style={[styles.rowTitle, { color: theme.textPrimary }]}>
              저녁 모드 (다크 테마)
            </Text>
            <Text style={[styles.rowDesc, { color: theme.textMuted }]}>
              밤에도 눈이 편안한 차분한 배경
            </Text>
          </View>
          <Switch
            value={data.settings.theme === "dark"}
            onValueChange={setThemeDark}
            trackColor={{ false: theme.borderStrong, true: theme.primary }}
            thumbColor="#FFFFFF"
          />
        </View>
      </View>

      <View
        style={[
          styles.group,
          styles.sectionPad,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <View style={styles.rowInfo}>
          <Text style={[styles.rowTitle, { color: theme.textPrimary }]}>
            글꼴 스타일
          </Text>
          <Text style={[styles.rowDesc, { color: theme.textMuted }]}>
            조약돌 하나로 남기는 오늘의 마음
          </Text>
        </View>
        <SegmentedControl
          options={FONT_OPTIONS}
          value={data.settings.fontPreset ?? "pretendard"}
          onChange={setFontPreset}
          fullWidth
        />
      </View>

      <View
        style={[
          styles.group,
          styles.sectionPad,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <View style={styles.rowInfo}>
          <Text style={[styles.rowTitle, { color: theme.textPrimary }]}>
            홈 · 잠금 화면 위젯 미리보기
          </Text>
          <Text style={[styles.rowDesc, { color: theme.textMuted }]}>
            프라이버시를 위해 감정 기록과 연속 일수만 표시돼요
          </Text>
        </View>
        <WidgetPreviewCard
          snapshot={widgetSnapshot}
          onTapDeepLink={handleDeepLink}
        />
      </View>

      <View
        style={[
          styles.group,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <View style={[styles.row, { borderBottomColor: theme.border }]}>
          <View style={styles.rowInfo}>
            <Text style={[styles.rowTitle, { color: theme.textPrimary }]}>
              월경 주기 · 배란일 기능
            </Text>
            <Text style={[styles.rowDesc, { color: theme.textMuted }]}>
              평소엔 숨기고 달력 상단 🌙 버튼으로 열기
            </Text>
          </View>
          <Switch
            value={data.cycle.enabled}
            onValueChange={setCycleFeatureEnabled}
            trackColor={{ false: theme.borderStrong, true: theme.primary }}
            thumbColor="#FFFFFF"
          />
        </View>
        <View style={[styles.row, { borderBottomColor: theme.border }]}>
          <View style={styles.rowInfo}>
            <Text style={[styles.rowTitle, { color: theme.textPrimary }]}>
              직전 생리일 · 주기 설정
            </Text>
            <Text style={[styles.rowDesc, { color: theme.textMuted }]}>
              {data.cycle.enabled && cycleSchedule.latestStart
                ? `${data.cycle.cycleLength}일 주기 · 직전 ${formatMonthDay(cycleSchedule.latestStart)}`
                : "꺼짐 (언제든 켤 수 있어요)"}
            </Text>
          </View>
          <Pressable
            onPress={() => openCycleModal("config")}
            style={[styles.pillBtn, { backgroundColor: theme.subtle }]}
          >
            <Text style={[styles.pillBtnText, { color: theme.primary }]}>설정</Text>
          </Pressable>
        </View>
        <View style={styles.rowNoBorder}>
          <View style={styles.rowInfo}>
            <Text style={[styles.rowTitle, { color: theme.textPrimary }]}>
              성별 · 시작 질문 다시 보기
            </Text>
            <Text style={[styles.rowDesc, { color: theme.textMuted }]}>
              처음 온보딩 선택 화면 열기
            </Text>
          </View>
          <Pressable
            onPress={() => openCycleModal("optin")}
            style={[styles.pillBtn, { backgroundColor: theme.subtle }]}
          >
            <Text style={[styles.pillBtnText, { color: theme.primary }]}>열기</Text>
          </Pressable>
        </View>
      </View>

      <View
        style={[
          styles.group,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <View style={[styles.row, { borderBottomColor: theme.border }]}>
          <View style={styles.rowInfo}>
            <Text style={[styles.rowTitle, { color: theme.textPrimary }]}>
              데이터 백업 (JSON)
            </Text>
            <Text style={[styles.rowDesc, { color: theme.textMuted }]}>
              {storageEngineLabel} · 기록 {Object.keys(data.entries).length}건 / 쉼표{" "}
              {data.comforts.length}건
            </Text>
          </View>
          <Pressable
            onPress={() => {
              setBackupMode("export");
              setImportError(null);
              setExportOpen(true);
            }}
            style={[styles.pillBtn, { backgroundColor: theme.subtle }]}
          >
            <Text style={[styles.pillBtnText, { color: theme.primary }]}>관리</Text>
          </Pressable>
        </View>
        <View style={[styles.row, { borderBottomColor: theme.border }]}>
          <View style={styles.rowInfo}>
            <Text style={[styles.rowTitle, { color: theme.textPrimary }]}>
              샘플 데이터 불러오기
            </Text>
            <Text style={[styles.rowDesc, { color: theme.textMuted }]}>
              미리보기용 기록과 취향으로 복원
            </Text>
          </View>
          <Pressable
            onPress={() => setConfirmAction("resetSample")}
            style={[styles.pillBtn, { backgroundColor: theme.subtle }]}
          >
            <Text style={[styles.pillBtnText, { color: theme.primary }]}>복원</Text>
          </Pressable>
        </View>
        <View style={styles.rowNoBorder}>
          <View style={styles.rowInfo}>
            <Text style={[styles.rowTitle, { color: theme.textPrimary }]}>
              기록 비우고 새로 시작
            </Text>
            <Text style={[styles.rowDesc, { color: theme.textMuted }]}>
              모든 데이터를 초기화하고 첫날부터 시작
            </Text>
          </View>
          <Pressable
            onPress={() => setConfirmAction("resetEmpty")}
            style={[
              styles.pillBtn,
              { backgroundColor: theme.moods.heavy.soft },
            ]}
          >
            <Text
              style={[styles.pillBtnText, { color: theme.moods.heavy.ink }]}
            >
              초기화
            </Text>
          </Pressable>
        </View>
      </View>

      <Modal
        visible={exportOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setExportOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <Pressable
            style={styles.scrim}
            onPress={() => setExportOpen(false)}
          />
          <View
            style={[
              styles.exportCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <View style={styles.exportHead}>
              <Text style={[styles.exportTitle, { color: theme.textPrimary }]}>
                데이터 백업 · 복원
              </Text>
              <Pressable
                onPress={() => setExportOpen(false)}
                style={[styles.closeBtn, { backgroundColor: theme.subtle }]}
              >
                <CloseIcon size={15} color={theme.textSecondary} />
              </Pressable>
            </View>
            <SegmentedControl
              options={BACKUP_TABS}
              value={backupMode}
              onChange={(mode) => {
                setBackupMode(mode);
                setImportError(null);
              }}
              fullWidth
            />
            {backupMode === "export" ? (
              <>
                <ScrollView
                  style={[styles.jsonScroll, { backgroundColor: theme.subtle }]}
                >
                  <Text
                    selectable
                    style={[styles.jsonText, { color: theme.textPrimary }]}
                  >
                    {exportJson}
                  </Text>
                </ScrollView>
                <Pressable
                  onPress={handleCopyJson}
                  style={[styles.copyBtn, { backgroundColor: theme.primary }]}
                >
                  <Text style={styles.copyBtnText}>
                    {Platform.OS === "web" ? "복사하기" : "공유 / 저장하기"}
                  </Text>
                </Pressable>
              </>
            ) : (
              <>
                <TextInput
                  value={importText}
                  onChangeText={(v) => {
                    setImportText(v);
                    if (importError) setImportError(null);
                  }}
                  multiline
                  placeholder="백업해 둔 JSON 데이터를 여기에 붙여넣어 주세요"
                  placeholderTextColor={theme.textMuted}
                  style={[
                    styles.importInput,
                    {
                      backgroundColor: theme.subtle,
                      borderColor: importError ? theme.moods.heavy.main : theme.border,
                      color: theme.textPrimary,
                    },
                  ]}
                />
                {importError && (
                  <Text style={[styles.importError, { color: theme.moods.heavy.ink }]}>
                    {importError}
                  </Text>
                )}
                <Pressable
                  onPress={handleRestore}
                  style={[styles.copyBtn, { backgroundColor: theme.primary }]}
                >
                  <Text style={styles.copyBtnText}>백업 복원하기</Text>
                </Pressable>
              </>
            )}
          </View>
        </View>
      </Modal>

      <ConfirmDialog
        visible={confirmAction === "resetEmpty"}
        title="모든 기록을 비울까요?"
        message="감정 기록, 나의 쉼표, 주기 설정이 모두 초기화됩니다. 필요하다면 먼저 JSON 백업을 저장해 주세요."
        confirmLabel="초기화"
        destructive
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => {
          setConfirmAction(null);
          resetToEmpty();
        }}
      />
      <ConfirmDialog
        visible={confirmAction === "resetSample"}
        title="샘플 데이터를 불러올까요?"
        message="현재 저장된 기록이 미리보기용 샘플 데이터로 바뀝니다."
        confirmLabel="불러오기"
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => {
          setConfirmAction(null);
          resetToSample();
        }}
      />
      <ConfirmDialog
        visible={confirmAction === "restore"}
        title="백업 데이터로 복원할까요?"
        message="현재 기기에 저장된 기록을 붙여넣은 JSON 백업으로 덮어씁니다."
        confirmLabel="복원하기"
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => {
          setConfirmAction(null);
          executeRestore();
        }}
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
  subtitle: {
    fontSize: 12.5,
    marginTop: 1,
  },
  group: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    overflow: "hidden",
  },
  sectionPad: {
    padding: 15,
    gap: 11,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    gap: 12,
  },
  rowNoBorder: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 12,
  },
  rowInfo: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    fontSize: 14,
    fontWeight: "600",
  },
  rowDesc: {
    fontSize: 11.5,
  },
  pillBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: RADII.pill,
  },
  pillBtnText: {
    fontSize: 12,
    fontWeight: "700",
  },
  modalBackdrop: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  scrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(34, 30, 26, 0.48)",
  },
  exportCard: {
    width: "100%",
    maxWidth: 420,
    maxHeight: "78%",
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: 18,
    gap: 12,
  },
  exportHead: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  exportTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  jsonScroll: {
    borderRadius: RADII.md,
    padding: 12,
    maxHeight: 340,
  },
  jsonText: {
    fontFamily: Platform.select({ ios: "Menlo", android: "monospace", default: "monospace" }),
    fontSize: 11,
    lineHeight: 16,
  },
  copyBtn: {
    paddingVertical: 12,
    borderRadius: RADII.pill,
    alignItems: "center",
  },
  copyBtnText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  importInput: {
    minHeight: 190,
    maxHeight: 280,
    borderRadius: RADII.md,
    borderWidth: 1,
    padding: 12,
    textAlignVertical: "top",
    fontFamily: Platform.select({ ios: "Menlo", android: "monospace", default: "monospace" }),
    fontSize: 11.5,
    lineHeight: 17,
  },
  importError: {
    fontSize: 12,
    fontWeight: "600",
  },
});
