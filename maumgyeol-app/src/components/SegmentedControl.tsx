import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { AppText as Text } from "./AppText";
import { useTheme } from "../theme/ThemeContext";
import { RADII } from "../theme/tokens";

export interface SegmentOption<T extends string> {
  readonly value: T;
  readonly label: string;
}

interface SegmentedControlProps<T extends string> {
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (next: T) => void;
  fullWidth?: boolean;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  fullWidth = false,
}: SegmentedControlProps<T>) {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.track,
        { backgroundColor: theme.subtle, borderColor: theme.border },
        fullWidth && styles.fullWidth,
      ]}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <Pressable
            key={opt.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(opt.value)}
            style={[
              styles.item,
              fullWidth && styles.itemFlex,
              active && {
                backgroundColor: theme.surface,
                shadowColor: "#000",
                shadowOpacity: theme.isDark ? 0.3 : 0.07,
                shadowRadius: 4,
                shadowOffset: { width: 0, height: 1 },
                elevation: 2,
              },
            ]}
          >
            <Text
              style={[
                styles.label,
                { color: active ? theme.textPrimary : theme.textSecondary },
              ]}
            >
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: "row",
    padding: 3,
    borderRadius: RADII.pill,
    borderWidth: 1,
    alignItems: "center",
  },
  fullWidth: {
    width: "100%",
  },
  item: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: RADII.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  itemFlex: {
    flex: 1,
  },
  label: {
    fontSize: 12.5,
    fontWeight: "600",
  },
});
