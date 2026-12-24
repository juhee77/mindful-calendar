import React from "react";
import Svg, { Circle, Ellipse, Path } from "react-native-svg";
import { useTheme } from "../theme/ThemeContext";

export type BrandLogoSize = "sm" | "md" | "lg";

const SIZE_MAP: Readonly<Record<BrandLogoSize, number>> = {
  sm: 30,
  md: 48,
  lg: 78,
};

export function BrandLogo({ size = "md" }: { size?: BrandLogoSize }) {
  const theme = useTheme();
  const dim = SIZE_MAP[size];

  return (
    <Svg width={dim} height={dim} viewBox="0 0 100 100" fill="none">
      {/* Subtle zen ripples */}
      <Circle
        cx={50}
        cy={50}
        r={42}
        stroke={theme.primary}
        strokeOpacity={0.22}
        strokeWidth={1.6}
      />
      <Circle
        cx={50}
        cy={50}
        r={33}
        stroke={theme.primary}
        strokeOpacity={0.32}
        strokeWidth={1.3}
      />

      {/* Primary Calm Sage organic pebble */}
      <Path
        d="M46 21 C65 20, 77 33, 76 50 C75 68, 62 79, 43 79 C24 79, 14 66, 15 48 C16 30, 28 22, 46 21 Z"
        fill={theme.primary}
      />
      <Ellipse
        cx={34}
        cy={36}
        rx={9}
        ry={5}
        fill="rgba(255, 255, 255, 0.34)"
        transform="rotate(-24 34 36)"
      />

      {/* Nestled Warm Clay-Apricot pebble */}
      <Path
        d="M70 50 C81 50, 88 57, 88 67 C88 77, 80 84, 69 83 C58 82, 52 75, 53 65 C54 56, 61 50, 70 50 Z"
        fill="#DA9872"
      />
      <Ellipse
        cx={64}
        cy={59}
        rx={4.5}
        ry={2.6}
        fill="rgba(255, 255, 255, 0.38)"
        transform="rotate(-22 64 59)"
      />

      {/* Tiny warm joy dot */}
      <Circle cx={71} cy={29} r={4.5} fill="#F2C572" />
    </Svg>
  );
}
