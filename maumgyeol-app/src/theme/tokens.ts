import type { FontPreset, MoodId, ThemeMode } from "../domain/types";

export interface FontFamilySet {
  readonly regular?: string;
  readonly medium?: string;
  readonly bold?: string;
}

export const FONT_PRESET_MAP: Readonly<Record<FontPreset, FontFamilySet>> = {
  pretendard: {
    regular: "Pretendard-Regular",
    medium: "Pretendard-SemiBold",
    bold: "Pretendard-Bold",
  },
  gowun: {
    regular: "GowunBatang_400Regular",
    medium: "GowunBatang_700Bold",
    bold: "GowunBatang_700Bold",
  },
  system: {},
};

export interface ThemePalette {
  readonly mode: ThemeMode;
  readonly isDark: boolean;
  readonly fontPreset: FontPreset;
  readonly fonts: FontFamilySet;
  readonly primary: string;
  readonly primaryHover: string;
  readonly primarySoft: string;
  readonly accent: string;
  readonly accentSoft: string;
  readonly canvas: string;
  readonly surface: string;
  readonly subtle: string;
  readonly border: string;
  readonly borderStrong: string;
  readonly textPrimary: string;
  readonly textSecondary: string;
  readonly textMuted: string;
  readonly overlay: string;
  readonly tabBarBg: string;
  readonly cyclePeriod: string;
  readonly cyclePeriodSoft: string;
  readonly cyclePeriodInk: string;
  readonly cycleOvulation: string;
  readonly cycleOvulationSoft: string;
  readonly cycleOvulationInk: string;
  readonly starActive: string;
  readonly starBg: string;
  readonly moods: Readonly<
    Record<MoodId, { readonly main: string; readonly soft: string; readonly ink: string }>
  >;
}

export const LIGHT_THEME: ThemePalette = {
  mode: "light",
  isDark: false,
  fontPreset: "pretendard",
  fonts: FONT_PRESET_MAP.pretendard,
  primary: "#5E7C6B",
  primaryHover: "#4E6A5A",
  primarySoft: "#E7EFEA",
  accent: "#C97D60",
  accentSoft: "#F7EAE4",
  canvas: "#FAF7F2",
  surface: "#FFFFFF",
  subtle: "#F3EEE6",
  border: "#E8E1D6",
  borderStrong: "#D7CEC0",
  textPrimary: "#2A2825",
  textSecondary: "#6D6860",
  textMuted: "#9E978D",
  overlay: "rgba(34, 30, 26, 0.42)",
  tabBarBg: "rgba(255, 255, 255, 0.94)",
  cyclePeriod: "#D9868A",
  cyclePeriodSoft: "#F9E8E9",
  cyclePeriodInk: "#8C3B40",
  cycleOvulation: "#9B8CC2",
  cycleOvulationSoft: "#EFEBF8",
  cycleOvulationInk: "#574587",
  starActive: "#E2A832",
  starBg: "#FDF4E2",
  moods: {
    calm: { main: "#8FB3A2", soft: "#E9F2EE", ink: "#36594A" },
    joy: { main: "#F2C572", soft: "#FDF4E2", ink: "#7A5413" },
    neutral: { main: "#C7C1B8", soft: "#F2F0EC", ink: "#57524B" },
    tired: { main: "#9CA9C9", soft: "#ECEFF6", ink: "#3E4C70" },
    anxious: { main: "#E6A17C", soft: "#FAEDE6", ink: "#7F4222" },
    heavy: { main: "#D17F7B", soft: "#F7E8E7", ink: "#73302D" },
  },
};

export const DARK_THEME: ThemePalette = {
  mode: "dark",
  isDark: true,
  fontPreset: "pretendard",
  fonts: FONT_PRESET_MAP.pretendard,
  primary: "#86AB96",
  primaryHover: "#9BC0AB",
  primarySoft: "#25332B",
  accent: "#DF987B",
  accentSoft: "#382822",
  canvas: "#171614",
  surface: "#22201D",
  subtle: "#2C2925",
  border: "#38342E",
  borderStrong: "#4A443C",
  textPrimary: "#F2EDE6",
  textSecondary: "#B5AEA4",
  textMuted: "#827B72",
  overlay: "rgba(8, 7, 6, 0.62)",
  tabBarBg: "rgba(34, 32, 29, 0.94)",
  cyclePeriod: "#E29498",
  cyclePeriodSoft: "#3B2527",
  cyclePeriodInk: "#F2B5B8",
  cycleOvulation: "#B1A3D6",
  cycleOvulationSoft: "#2D283A",
  cycleOvulationInk: "#CFC4EC",
  starActive: "#EAB950",
  starBg: "#3A301F",
  moods: {
    calm: { main: "#8FB3A2", soft: "#24332C", ink: "#AED0BF" },
    joy: { main: "#F2C572", soft: "#3A301F", ink: "#F5D28E" },
    neutral: { main: "#C7C1B8", soft: "#2F2D2A", ink: "#D8D2C9" },
    tired: { main: "#9CA9C9", soft: "#262B38", ink: "#BBC6E1" },
    anxious: { main: "#E6A17C", soft: "#3A2A22", ink: "#F0B89A" },
    heavy: { main: "#D17F7B", soft: "#382423", ink: "#E6A4A0" },
  },
};

export const RADII = {
  xs: 8,
  sm: 12,
  md: 18,
  lg: 24,
  sheet: 28,
  pill: 999,
} as const;

export function getThemePalette(
  mode: ThemeMode,
  fontPreset: FontPreset = "pretendard"
): ThemePalette {
  const base = mode === "dark" ? DARK_THEME : LIGHT_THEME;
  return {
    ...base,
    fontPreset,
    fonts: FONT_PRESET_MAP[fontPreset],
  };
}
