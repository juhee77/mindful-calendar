import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { AppText as Text } from "./AppText";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { AppTab } from "../domain/types";
import { useTheme } from "../theme/ThemeContext";
import {
  CalendarIcon,
  ChartIcon,
  HeartIcon,
  PlusIcon,
  SettingsIcon,
} from "./Icons";

interface TabBarProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  onPressFab: () => void;
}

const TABS: readonly {
  readonly id: AppTab;
  readonly label: string;
}[] = [
  { id: "calendar", label: "달력" },
  { id: "comforts", label: "취향" },
  { id: "insights", label: "리포트" },
  { id: "settings", label: "설정" },
];

export function TabBar({ activeTab, onSelectTab, onPressFab }: TabBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const bottomPad = Math.max(insets.bottom, 10);

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="오늘 마음 기록하기"
        onPress={onPressFab}
        style={({ pressed }) => [
          styles.fab,
          {
            bottom: 68 + bottomPad,
            backgroundColor: pressed ? theme.primaryHover : theme.primary,
            transform: [{ scale: pressed ? 0.95 : 1 }],
          },
        ]}
      >
        <PlusIcon size={25} color="#FFFFFF" />
      </Pressable>

      <View
        style={[
          styles.bar,
          {
            backgroundColor: theme.tabBarBg,
            borderTopColor: theme.border,
            paddingBottom: bottomPad,
          },
        ]}
      >
        {TABS.map((tab) => {
          const active = tab.id === activeTab;
          const color = active ? theme.primary : theme.textMuted;
          return (
            <Pressable
              key={tab.id}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              onPress={() => onSelectTab(tab.id)}
              style={styles.tabBtn}
            >
              {tab.id === "calendar" && <CalendarIcon size={21} color={color} />}
              {tab.id === "comforts" && <HeartIcon size={21} color={color} filled={active} />}
              {tab.id === "insights" && <ChartIcon size={21} color={color} />}
              {tab.id === "settings" && <SettingsIcon size={21} color={color} />}
              <Text style={[styles.label, { color }]}>{tab.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingTop: 9,
    paddingHorizontal: 8,
    borderTopWidth: 1,
  },
  tabBtn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    paddingVertical: 4,
  },
  label: {
    fontSize: 11,
    fontWeight: "600",
  },
  fab: {
    position: "absolute",
    right: 18,
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#5E7C6B",
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
    zIndex: 20,
  },
});
