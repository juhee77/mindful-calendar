import React from "react";
import { Platform, StyleSheet, View } from "react-native";
import { useFonts } from "expo-font";
import {
  GowunBatang_400Regular,
  GowunBatang_700Bold,
} from "@expo-google-fonts/gowun-batang";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { AppText as Text } from "./src/components/AppText";
import { BrandLogo } from "./src/components/BrandLogo";
import { TabBar } from "./src/components/TabBar";
import { ToastBanner } from "./src/components/ToastBanner";
import { BreathingRitualModal } from "./src/features/calendar/BreathingRitualModal";
import { CalendarScreen } from "./src/features/calendar/CalendarScreen";
import { CheckinSheetModal } from "./src/features/calendar/CheckinSheetModal";
import { ComfortsScreen } from "./src/features/comforts/ComfortsScreen";
import { CycleOnboardingModal } from "./src/features/cycle/CycleOnboardingModal";
import { InsightsScreen } from "./src/features/insights/InsightsScreen";
import { LockOverlay } from "./src/features/lock/LockOverlay";
import { SettingsScreen } from "./src/features/settings/SettingsScreen";
import { AppProvider, useApp } from "./src/store/AppContext";
import { useTheme } from "./src/theme/ThemeContext";

function MainShell({ fontsReady }: { fontsReady: boolean }) {
  const theme = useTheme();
  const {
    hydrated,
    todayKey,
    activeTab,
    setActiveTab,
    openCheckin,
    locked,
    unlockApp,
    toast,
  } = useApp();

  if (!hydrated || !fontsReady) {
    return (
      <View style={[styles.splashWrap, { backgroundColor: theme.canvas }]}>
        <StatusBar style={theme.isDark ? "light" : "dark"} />
        <BrandLogo size="lg" />
        <Text style={[styles.splashTitle, { color: theme.textPrimary }]}>마음결</Text>
        <Text style={[styles.splashSub, { color: theme.textMuted }]}>
          조약돌 하나로 남기는 오늘의 마음
        </Text>
      </View>
    );
  }

  const inner = (
    <SafeAreaView
      edges={["top", "left", "right"]}
      style={[styles.appFrame, { backgroundColor: theme.canvas }]}
    >
      <StatusBar style={theme.isDark ? "light" : "dark"} />

      <View style={styles.screenArea}>
        {activeTab === "calendar" && <CalendarScreen />}
        {activeTab === "comforts" && <ComfortsScreen />}
        {activeTab === "insights" && <InsightsScreen />}
        {activeTab === "settings" && <SettingsScreen />}
      </View>

      <TabBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onPressFab={() => openCheckin(todayKey)}
      />

      <CheckinSheetModal />
      <BreathingRitualModal />
      <CycleOnboardingModal />
      <ToastBanner message={toast} />

      {locked && <LockOverlay onUnlock={unlockApp} />}
    </SafeAreaView>
  );

  if (Platform.OS === "web") {
    return (
      <View
        style={[
          styles.webBackdrop,
          { backgroundColor: theme.isDark ? "#0F0E0D" : "#EFEAE1" },
        ]}
      >
        <View
          style={[
            styles.webPhoneWrap,
            {
              backgroundColor: theme.canvas,
              borderColor: theme.border,
            },
          ]}
        >
          {inner}
        </View>
      </View>
    );
  }

  return inner;
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    "Pretendard-Regular": require("./assets/fonts/Pretendard-Regular.otf"),
    "Pretendard-SemiBold": require("./assets/fonts/Pretendard-SemiBold.otf"),
    "Pretendard-Bold": require("./assets/fonts/Pretendard-Bold.otf"),
    GowunBatang_400Regular,
    GowunBatang_700Bold,
  });

  const fontsReady = fontsLoaded || Boolean(fontError);

  return (
    <SafeAreaProvider>
      <AppProvider>
        <MainShell fontsReady={fontsReady} />
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  webBackdrop: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  webPhoneWrap: {
    flex: 1,
    width: "100%",
    maxWidth: 460,
    maxHeight: "100%",
    borderLeftWidth: 1,
    borderRightWidth: 1,
    overflow: "hidden",
  },
  appFrame: {
    flex: 1,
    position: "relative",
  },
  screenArea: {
    flex: 1,
  },
  splashWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  splashTitle: {
    fontSize: 26,
    fontWeight: "700",
    letterSpacing: -0.5,
    marginTop: 6,
  },
  splashSub: {
    fontSize: 13.5,
    fontWeight: "500",
  },
});
