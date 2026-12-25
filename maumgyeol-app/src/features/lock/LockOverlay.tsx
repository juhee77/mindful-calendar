import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { AppText as Text } from "../../components/AppText";
import { BrandLogo } from "../../components/BrandLogo";
import { LockIcon } from "../../components/Icons";
import { useTheme } from "../../theme/ThemeContext";
import { RADII } from "../../theme/tokens";

export function LockOverlay({ onUnlock }: { onUnlock: () => void }) {
  const theme = useTheme();
  return (
    <View style={[styles.overlay, { backgroundColor: theme.canvas }]}>
      <BrandLogo size="md" />
      <View style={[styles.badge, { backgroundColor: theme.primarySoft }]}>
        <LockIcon size={24} color={theme.primary} />
      </View>
      <Text style={[styles.title, { color: theme.textPrimary }]}>마음결 잠금</Text>
      <Text style={[styles.desc, { color: theme.textSecondary }]}>
        소중한 감정과 취향 기록을 안전하게 보호하고 있어요.
      </Text>
      <Pressable
        onPress={onUnlock}
        style={[styles.btn, { backgroundColor: theme.primary }]}
      >
        <Text style={styles.btnText}>잠금 해제하기</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    gap: 14,
    zIndex: 200,
  },
  badge: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
  },
  desc: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 21,
  },
  btn: {
    marginTop: 10,
    paddingVertical: 13,
    paddingHorizontal: 28,
    borderRadius: RADII.pill,
  },
  btnText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
});
