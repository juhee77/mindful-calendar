import React, { createContext, useContext } from "react";
import { LIGHT_THEME, type ThemePalette } from "./tokens";

const ThemeContext = createContext<ThemePalette>(LIGHT_THEME);

export function ThemeProvider({
  palette,
  children,
}: {
  palette: ThemePalette;
  children: React.ReactNode;
}) {
  return (
    <ThemeContext.Provider value={palette}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): ThemePalette {
  return useContext(ThemeContext);
}
