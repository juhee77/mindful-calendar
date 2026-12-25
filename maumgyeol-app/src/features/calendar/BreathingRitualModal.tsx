import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import { AppText as Text } from "../../components/AppText";
import { OrganicPebble } from "../../components/OrganicPebble";
import { HEAVY_MOODS, MOOD_MAP } from "../../domain/moods";
import { useApp } from "../../store/AppContext";
import { useTheme } from "../../theme/ThemeContext";
import { RADII } from "../../theme/tokens";

export function BreathingRitualModal() {
  const theme = useTheme();
  const { data, ritualMood, closeRitual } = useApp();
  const scaleAnim = useRef(new Animated.Value(0.86)).current;
  const ringAnim = useRef(new Animated.Value(0.78)).current;
  const [phaseLabel, setPhaseLabel] = useState("천천히 들이쉬세요 · 4초");
  const [countdown, setCountdown] = useState(4);
  const [comfortIdx, setComfortIdx] = useState(0);

  const comfortPool = useMemo(() => {
    const tastes = data.comforts.filter((c) => c.type === "taste");
    return tastes.length > 0 ? tastes : data.comforts;
  }, [data.comforts]);

  useEffect(() => {
    if (!ritualMood) return;
    const favIdx = comfortPool.findIndex((c) => c.favorite);
    setComfortIdx(favIdx >= 0 ? favIdx : 0);

    const useNative = Platform.OS !== "web";
    const loop = Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(scaleAnim, {
            toValue: 1.22,
            duration: 4000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: useNative,
          }),
          Animated.timing(scaleAnim, {
            toValue: 0.86,
            duration: 6000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: useNative,
          }),
        ]),
        Animated.sequence([
          Animated.timing(ringAnim, {
            toValue: 1.12,
            duration: 4000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: useNative,
          }),
          Animated.timing(ringAnim, {
            toValue: 0.78,
            duration: 6000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: useNative,
          }),
        ]),
      ])
    );
    loop.start();

    const startMs = Date.now();
    const tick = () => {
      const elapsed = ((Date.now() - startMs) / 1000) % 10;
      if (elapsed < 4) {
        setPhaseLabel("천천히 들이쉬세요 · 4초");
        setCountdown(Math.max(1, Math.ceil(4 - elapsed)));
      } else {
        setPhaseLabel("부드럽게 내쉬세요 · 6초");
        setCountdown(Math.max(1, Math.ceil(10 - elapsed)));
      }
    };
    tick();
    const interval = setInterval(tick, 200);

    return () => {
      loop.stop();
      clearInterval(interval);
    };
  }, [ritualMood, comfortPool, ringAnim, scaleAnim]);

  if (!ritualMood) return null;

  const moodDef = MOOD_MAP[ritualMood];
  const showComfort = HEAVY_MOODS.includes(ritualMood) && comfortPool.length > 0;
  const pickedComfort = showComfort
    ? comfortPool[comfortIdx % comfortPool.length]
    : null;

  return (
    <Modal visible animationType="fade" onRequestClose={closeRitual}>
      <View style={[styles.container, { backgroundColor: theme.canvas }]}>
        <View style={styles.stage}>
          <Animated.View
            style={[
              styles.ringOuter,
              {
                borderColor: theme.primary,
                backgroundColor: theme.primarySoft,
                transform: [{ scale: ringAnim }],
              },
            ]}
          />
          <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
            <OrganicPebble mood={ritualMood} size="xl">
              <Text style={styles.timerText}>{countdown}</Text>
            </OrganicPebble>
          </Animated.View>
        </View>

        <Text style={[styles.phase, { color: theme.primary }]}>{phaseLabel}</Text>
        <Text style={[styles.title, { color: theme.textPrimary }]}>
          {moodDef.ritualTitle}
        </Text>
        <Text style={[styles.message, { color: theme.textSecondary }]}>
          {moodDef.ritualMessage}
        </Text>
        <Text style={[styles.rhythmNote, { color: theme.textMuted }]}>
          4초 들이쉬기 · 6초 내쉬기 리듬
        </Text>

        {pickedComfort && (
          <View
            style={[
              styles.comfortBox,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <View style={styles.comfortHead}>
              <Text style={[styles.comfortEyebrow, { color: theme.accent }]}>
                내가 적어둔 편안한 취향
              </Text>
              {comfortPool.length > 1 && (
                <Pressable
                  onPress={() => setComfortIdx((i) => (i + 1) % comfortPool.length)}
                  style={[
                    styles.shuffleBtn,
                    { backgroundColor: theme.primarySoft },
                  ]}
                >
                  <Text style={[styles.shuffleText, { color: theme.primary }]}>
                    다른 취향
                  </Text>
                </Pressable>
              )}
            </View>
            <Text style={[styles.comfortText, { color: theme.textPrimary }]}>
              {pickedComfort.text}
            </Text>
          </View>
        )}

        <Pressable
          onPress={closeRitual}
          style={[styles.closeBtn, { backgroundColor: theme.primary }]}
        >
          <Text style={styles.closeBtnText}>달력으로 돌아가기</Text>
        </Pressable>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
    gap: 16,
  },
  stage: {
    width: 196,
    height: 196,
    alignItems: "center",
    justifyContent: "center",
  },
  ringOuter: {
    position: "absolute",
    width: 186,
    height: 186,
    borderRadius: 93,
    borderWidth: 1.5,
    opacity: 0.42,
  },
  timerText: {
    fontSize: 28,
    fontWeight: "700",
    color: "#FFFFFF",
    textShadowColor: "rgba(42, 40, 37, 0.25)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
  phase: {
    fontSize: 14.5,
    fontWeight: "700",
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    textAlign: "center",
  },
  message: {
    fontSize: 14.5,
    lineHeight: 22,
    textAlign: "center",
    maxWidth: 320,
  },
  rhythmNote: {
    fontSize: 12,
    fontWeight: "600",
  },
  comfortBox: {
    width: "100%",
    maxWidth: 340,
    borderRadius: RADII.md,
    borderWidth: 1,
    padding: 14,
    gap: 7,
  },
  comfortHead: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  comfortEyebrow: {
    fontSize: 11.5,
    fontWeight: "700",
  },
  shuffleBtn: {
    paddingVertical: 3,
    paddingHorizontal: 9,
    borderRadius: RADII.pill,
  },
  shuffleText: {
    fontSize: 11,
    fontWeight: "700",
  },
  comfortText: {
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 20,
  },
  closeBtn: {
    marginTop: 8,
    minWidth: 200,
    paddingVertical: 13,
    paddingHorizontal: 24,
    borderRadius: RADII.pill,
    alignItems: "center",
  },
  closeBtnText: {
    color: "#FFFFFF",
    fontSize: 14.5,
    fontWeight: "700",
  },
});
