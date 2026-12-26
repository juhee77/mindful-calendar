import React, { useMemo, useRef, useState } from "react";
import { Modal, Pressable, StyleSheet, View } from "react-native";
import Svg, {
  Circle,
  Ellipse,
  G,
  Line,
  Rect,
  Text as SvgText,
} from "react-native-svg";
import { AppText as Text } from "../../components/AppText";
import { CloseIcon } from "../../components/Icons";
import { SegmentedControl } from "../../components/SegmentedControl";
import { pad2 } from "../../domain/dateUtils";
import { buildMonthlyPosterModel, buildMonthlyPosterSvg } from "../../domain/poster";
import type { MoodEntry, ThemeMode } from "../../domain/types";
import { exportMonthlyPoster } from "../../services/poster";
import { useTheme } from "../../theme/ThemeContext";
import { RADII } from "../../theme/tokens";

interface MonthlyPosterModalProps {
  visible: boolean;
  entries: Readonly<Record<string, MoodEntry>>;
  year: number;
  month: number;
  defaultMode: ThemeMode;
  onClose: () => void;
  onToast: (msg: string) => void;
}

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"] as const;
const MODE_OPTIONS: readonly { readonly value: ThemeMode; readonly label: string }[] = [
  { value: "light", label: "Warm Paper" },
  { value: "dark", label: "Evening Calm" },
];

type SvgWithDataUrl = Svg & {
  toDataURL?: (cb: (base64: string) => void, options?: { width?: number; height?: number }) => void;
};

export function MonthlyPosterModal({
  visible,
  entries,
  year,
  month,
  defaultMode,
  onClose,
  onToast,
}: MonthlyPosterModalProps) {
  const theme = useTheme();
  const [posterMode, setPosterMode] = useState<ThemeMode>(defaultMode);
  const [exporting, setExporting] = useState(false);
  const svgRef = useRef<SvgWithDataUrl | null>(null);

  const model = useMemo(
    () => buildMonthlyPosterModel(entries, year, month),
    [entries, year, month]
  );

  if (!visible) return null;

  const isDark = posterMode === "dark";
  const bg = isDark ? "#171614" : "#FAF7F2";
  const card = isDark ? "#22201D" : "#FFFFFF";
  const border = isDark ? "#38342E" : "#E8E1D6";
  const primary = isDark ? "#86AB96" : "#5E7C6B";
  const primarySoft = isDark ? "#25332B" : "#E7EFEA";
  const ink = isDark ? "#F2EDE6" : "#2A2825";
  const secondary = isDark ? "#B5AEA4" : "#6D6860";
  const muted = isDark ? "#827B72" : "#9E978D";
  const emptyDot = isDark ? "#322F2B" : "#EFE9DF";

  const padX = 86;
  const gridLeft = padX + 44;
  const gridWidth = 1080 - gridLeft * 2;
  const colW = gridWidth / 7;
  const weekdayY = 398;
  const rowStartY = 468;
  const rowH = 112;
  const legendStartX = padX + 46;
  const legendStep = (1080 - legendStartX * 2) / 6;

  const headline = model.topMoodLabel
    ? `가장 많았던 마음 · ${model.topMoodLabel} (${model.topMoodPct}%)`
    : "오늘의 조약돌로 마음을 채워보세요";

  const capturePngBase64 = async (): Promise<string | null> => {
    const inst = svgRef.current;
    if (!inst || typeof inst.toDataURL !== "function") {
      return null;
    }
    return new Promise<string | null>((resolve) => {
      try {
        inst.toDataURL?.((data) => resolve(data || null), {
          width: 1080,
          height: 1350,
        });
      } catch {
        resolve(null);
      }
    });
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const svgMarkup = buildMonthlyPosterSvg(entries, year, month, posterMode);
      const filename = `maumgyeol-${year}-${pad2(month)}`;
      const summaryText = `마음결 ${year}년 ${month}월 — 총 ${model.totalLogged}일 기록${
        model.topMoodLabel ? ` · 가장 많았던 마음: ${model.topMoodLabel} (${model.topMoodPct}%)` : ""
      }`;
      const res = await exportMonthlyPoster({
        svgMarkup,
        filename,
        summaryText,
        capturePngBase64,
      });
      onToast(res.message);
    } finally {
      setExporting(false);
    }
  };

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={styles.scrim} onPress={onClose} />
        <View
          style={[
            styles.sheet,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={styles.header}>
            <View>
              <Text style={[styles.title, { color: theme.textPrimary }]}>
                한 달 마음 포스터
              </Text>
              <Text style={[styles.subtitle, { color: theme.textMuted }]}>
                감정 조약돌만 깔끔하게 담았어요
              </Text>
            </View>
            <Pressable
              accessibilityLabel="닫기"
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: theme.subtle }]}
            >
              <CloseIcon size={15} color={theme.textSecondary} />
            </Pressable>
          </View>

          <SegmentedControl
            options={MODE_OPTIONS}
            value={posterMode}
            onChange={setPosterMode}
            fullWidth
          />

          <View style={[styles.previewWrap, { borderColor: theme.border }]}>
            <Svg
              ref={(node) => {
                svgRef.current = node as SvgWithDataUrl | null;
              }}
              width="100%"
              height="100%"
              viewBox="0 0 1080 1350"
            >
              <Rect width="1080" height="1350" fill={bg} />
              <Circle
                cx="960"
                cy="140"
                r="170"
                fill="none"
                stroke={primary}
                strokeOpacity={0.14}
                strokeWidth="3"
              />
              <Circle
                cx="960"
                cy="140"
                r="120"
                fill="none"
                stroke={primary}
                strokeOpacity={0.12}
                strokeWidth="3"
              />
              <G>
                <Rect
                  x={padX}
                  y="94"
                  width="142"
                  height="44"
                  rx="22"
                  fill={primarySoft}
                />
                <SvgText
                  x={padX + 71}
                  y="124"
                  textAnchor="middle"
                  fontSize="21"
                  fontWeight="700"
                  fill={primary}
                >
                  마음결
                </SvgText>
                <SvgText
                  x={padX}
                  y="220"
                  fontSize="64"
                  fontWeight="700"
                  fill={ink}
                >
                  {`${year}년 ${month}월`}
                </SvgText>
                <SvgText
                  x={padX}
                  y="274"
                  fontSize="28"
                  fontWeight="500"
                  fill={secondary}
                >
                  {headline}
                </SvgText>
                <Rect
                  x={padX}
                  y="328"
                  width={1080 - padX * 2}
                  height="850"
                  rx="40"
                  fill={card}
                  stroke={border}
                  strokeWidth="2"
                />
                {WEEKDAYS.map((w, idx) => (
                  <SvgText
                    key={w}
                    x={gridLeft + colW * idx + colW / 2}
                    y={weekdayY}
                    textAnchor="middle"
                    fontSize="24"
                    fontWeight="600"
                    fill={muted}
                  >
                    {w}
                  </SvgText>
                ))}
                {model.days.map((d, i) => {
                  const slot = model.leadingBlanks + i;
                  const col = slot % 7;
                  const row = Math.floor(slot / 7);
                  const cx = gridLeft + colW * col + colW / 2;
                  const cy = rowStartY + row * rowH;
                  const pebbleY = cy + 28;
                  return (
                    <G key={d.dateKey}>
                      <SvgText
                        x={cx}
                        y={cy - 18}
                        textAnchor="middle"
                        fontSize="20"
                        fontWeight={d.hex ? "600" : "500"}
                        fill={d.hex ? secondary : muted}
                      >
                        {String(d.day)}
                      </SvgText>
                      {d.hex ? (
                        <>
                          <Circle cx={cx} cy={pebbleY} r="29" fill={d.hex} />
                          <Ellipse
                            cx={cx - 8}
                            cy={pebbleY - 10}
                            rx="9"
                            ry="5"
                            fill="#FFFFFF"
                            opacity={0.34}
                          />
                        </>
                      ) : (
                        <Circle cx={cx} cy={pebbleY} r="10" fill={emptyDot} />
                      )}
                    </G>
                  );
                })}
                <Line
                  x1={padX + 54}
                  y1="1042"
                  x2={1080 - padX - 54}
                  y2="1042"
                  stroke={border}
                  strokeWidth="2"
                  strokeDasharray="6 8"
                />
                {model.moodCounts.map((m, idx) => {
                  const x = legendStartX + legendStep * idx + legendStep / 2;
                  return (
                    <G key={m.mood}>
                      <Circle cx={x} cy="1090" r="14" fill={m.hex} />
                      <SvgText
                        x={x}
                        y="1132"
                        textAnchor="middle"
                        fontSize="20"
                        fontWeight="600"
                        fill={secondary}
                      >
                        {`${m.label} ${m.count}`}
                      </SvgText>
                    </G>
                  );
                })}
                <SvgText
                  x={padX}
                  y="1248"
                  fontSize="24"
                  fontWeight="600"
                  fill={primary}
                >
                  {`총 ${model.totalLogged}일의 마음 기록`}
                </SvgText>
                <SvgText
                  x={1080 - padX}
                  y="1248"
                  textAnchor="end"
                  fontSize="22"
                  fontWeight="500"
                  fill={muted}
                >
                  {`${year}.${pad2(month)} · maumgyeol`}
                </SvgText>
              </G>
            </Svg>
          </View>

          <Pressable
            disabled={exporting}
            onPress={handleExport}
            style={[
              styles.exportBtn,
              {
                backgroundColor: theme.primary,
                opacity: exporting ? 0.65 : 1,
              },
            ]}
          >
            <Text style={styles.exportBtnText}>
              {exporting ? "포스터를 만드는 중..." : "포스터 저장 · 공유"}
            </Text>
          </Pressable>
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
    padding: 18,
  },
  scrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(34, 30, 26, 0.54)",
  },
  sheet: {
    width: "100%",
    maxWidth: 380,
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: 18,
    gap: 12,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  title: {
    fontSize: 16.5,
    fontWeight: "700",
  },
  subtitle: {
    fontSize: 12,
    marginTop: 1,
  },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  previewWrap: {
    width: "100%",
    aspectRatio: 4 / 5,
    borderRadius: RADII.md,
    borderWidth: 1,
    overflow: "hidden",
  },
  exportBtn: {
    paddingVertical: 12,
    borderRadius: RADII.pill,
    alignItems: "center",
  },
  exportBtnText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
});
