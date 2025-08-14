import React, { useEffect } from "react";
import { StatusBar } from "expo-status-bar";
import { useThemeStore } from "../stores/themeStore";

interface ThemeProviderProps {
  children: React.ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const { isDarkMode } = useThemeStore();

  useEffect(() => {
    // Update status bar style based on theme
    // Note: setBarStyle is not available in expo-status-bar
    // The StatusBar component will handle the styling automatically
  }, [isDarkMode]);

  return (
    <>
      <StatusBar style={isDarkMode ? "light" : "dark"} />
      {children}
    </>
  );
};
