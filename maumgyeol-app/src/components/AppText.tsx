import React from "react";
import {
  StyleSheet,
  Text as RNText,
  type TextProps,
  type TextStyle,
} from "react-native";
import { useTheme } from "../theme/ThemeContext";

function pickFontFamily(
  weight: TextStyle["fontWeight"],
  fonts: { readonly regular?: string; readonly medium?: string; readonly bold?: string }
): string | undefined {
  if (weight === "bold" || weight === "700" || weight === "800" || weight === "900") {
    return fonts.bold ?? fonts.medium ?? fonts.regular;
  }
  if (weight === "500" || weight === "600") {
    return fonts.medium ?? fonts.regular;
  }
  return fonts.regular;
}

export function AppText({ style, ...props }: TextProps) {
  const { fonts } = useTheme();

  if (!fonts.regular && !fonts.medium && !fonts.bold) {
    return <RNText {...props} style={style} />;
  }

  const flat = StyleSheet.flatten(style) ?? {};
  // Keep explicit fontFamily (e.g. Menlo monospace JSON backup view) untouched
  if (flat.fontFamily) {
    return <RNText {...props} style={style} />;
  }

  const resolvedFamily = pickFontFamily(flat.fontWeight, fonts);
  if (!resolvedFamily) {
    return <RNText {...props} style={style} />;
  }

  // Clear fontWeight when applying a static custom font so Android/iOS render the exact face
  const nextStyle: TextStyle = {
    ...flat,
    fontFamily: resolvedFamily,
    fontWeight: undefined,
  };

  return <RNText {...props} style={nextStyle} />;
}
