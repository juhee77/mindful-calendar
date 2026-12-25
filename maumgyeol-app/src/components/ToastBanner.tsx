import React from "react";
import { StyleSheet, View } from "react-native";
import { AppText as Text } from "./AppText";
import { useTheme } from "../theme/ThemeContext";
import { RADII } from "../theme/tokens";

export function ToastBanner({ message }: { message: string | null }) {
  const theme = useTheme();
  if (!message) return null;

  return (
    <View pointerEvents="none" style={styles.wrap}>
      <View
        style={[
          styles.pill,
          {
            backgroundColor: theme.textPrimary,
          },
        ]}
      >
        <Text style={[styles.text, { color: theme.canvas }]}>{message}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    left: 20,
    right: 20,
    bottom: 92,
    alignItems: "center",
    zIndex: 100,
  },
  pill: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: RADII.pill,
    shadowColor: "#000",
    shadowOpacity: 0.16,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  text: {
    fontSize: 13,
    fontWeight: "600",
  },
});
