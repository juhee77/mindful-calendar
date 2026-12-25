import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { AppText as Text } from "../../components/AppText";
import { ChevronRightIcon } from "../../components/Icons";
import { OrganicPebble } from "../../components/OrganicPebble";
import { useTheme } from "../../theme/ThemeContext";
import { RADII } from "../../theme/tokens";

export function TodayCheckinBanner({ onPress }: { onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.banner,
        {
          backgroundColor: theme.primarySoft,
          borderColor: theme.primary,
          opacity: pressed ? 0.88 : 1,
        },
      ]}
    >
      <View style={styles.left}>
        <OrganicPebble mood="calm" size="sm" />
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { color: theme.textPrimary }]}>
            오늘 마음의 결은 어떤가요?
          </Text>
          <Text style={[styles.sub, { color: theme.primary }]}>
            3초 만에 오늘의 조약돌 남기기
          </Text>
        </View>
      </View>
      <ChevronRightIcon size={18} color={theme.primary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: RADII.md,
    borderWidth: 1,
    gap: 10,
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    flex: 1,
  },
  title: {
    fontSize: 13.5,
    fontWeight: "700",
  },
  sub: {
    fontSize: 11.5,
    fontWeight: "600",
    marginTop: 1,
  },
});
