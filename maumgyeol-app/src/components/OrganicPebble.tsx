import React from "react";
import { View } from "react-native";
import Svg, { Ellipse, Path } from "react-native-svg";
import type { MoodId } from "../domain/types";
import { useTheme } from "../theme/ThemeContext";

export type PebbleSize = "xs" | "sm" | "md" | "lg" | "xl";

const SIZE_MAP: Readonly<Record<PebbleSize, number>> = {
  xs: 12,
  sm: 22,
  md: 36,
  lg: 50,
  xl: 108,
};

// 6 distinct organic silhouettes matching the mockup's rounded stone aesthetic
const PEBBLE_PATHS: Readonly<Record<MoodId, string>> = {
  calm: "M52 12 C76 11, 90 27, 89 48 C88 71, 72 87, 49 88 C25 89, 11 73, 11 51 C11 29, 28 13, 52 12 Z",
  joy: "M48 11 C71 10, 90 24, 90 49 C90 73, 73 89, 51 89 C27 89, 10 74, 10 50 C10 26, 26 12, 48 11 Z",
  neutral: "M50 13 C74 13, 88 28, 88 50 C88 72, 73 87, 50 87 C27 87, 12 72, 12 50 C12 28, 26 13, 50 13 Z",
  tired: "M56 14 C79 14, 91 31, 89 53 C87 74, 69 86, 46 86 C23 86, 9 71, 11 49 C13 27, 33 14, 56 14 Z",
  anxious: "M44 12 C69 9, 89 25, 90 48 C91 71, 75 90, 52 88 C28 86, 10 72, 10 49 C10 27, 21 15, 44 12 Z",
  heavy: "M50 10 C72 11, 88 28, 88 53 C88 76, 70 90, 48 89 C25 88, 12 73, 12 50 C12 27, 28 9, 50 10 Z",
};

interface OrganicPebbleProps {
  mood: MoodId;
  size?: PebbleSize;
  children?: React.ReactNode;
}

export function OrganicPebble({ mood, size = "sm", children }: OrganicPebbleProps) {
  const theme = useTheme();
  const dim = SIZE_MAP[size];
  const color = theme.moods[mood].main;
  const showHighlight = size !== "xs";

  return (
    <View
      style={{
        width: dim,
        height: dim,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Svg
        width={dim}
        height={dim}
        viewBox="0 0 100 100"
        style={{ position: "absolute", top: 0, left: 0 }}
      >
        <Path d={PEBBLE_PATHS[mood]} fill={color} />
        <Path
          d={PEBBLE_PATHS[mood]}
          fill="rgba(42, 40, 37, 0.06)"
          transform="translate(2, 3) scale(0.95)"
        />
        <Path d={PEBBLE_PATHS[mood]} fill={color} transform="scale(0.96) translate(1, 0)" />
        {showHighlight && (
          <Ellipse
            cx={34}
            cy={30}
            rx={13}
            ry={7.5}
            fill="rgba(255, 255, 255, 0.42)"
            transform="rotate(-24 34 30)"
          />
        )}
      </Svg>
      {children}
    </View>
  );
}
