import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface ThemeColors {
  // Background colors
  background: string;
  surface: string;
  surfaceSecondary: string;

  // Text colors
  text: string;
  textSecondary: string;
  textMuted: string;

  // Border colors
  border: string;
  borderLight: string;

  // Status colors
  primary: string;
  primaryLight: string;
  success: string;
  successLight: string;
  warning: string;
  error: string;
  errorLight: string;

  // Card colors
  card: string;
  cardSecondary: string;

  // Input colors
  input: string;
  inputBorder: string;
  placeholder: string;
}

interface ThemeState {
  isDarkMode: boolean;
  colors: ThemeColors;
  toggleTheme: () => void;
  setTheme: (isDark: boolean) => void;
}

const lightColors: ThemeColors = {
  background: "#f9fafb", // bg-gray-50
  surface: "#ffffff", // bg-white
  surfaceSecondary: "#f3f4f6", // bg-gray-100

  text: "#1f2937", // text-gray-800
  textSecondary: "#6b7280", // text-gray-500
  textMuted: "#9ca3af", // text-gray-400

  border: "#e5e7eb", // border-gray-200
  borderLight: "#f3f4f6", // border-gray-100

  primary: "#22c55e", // green-500
  primaryLight: "#dcfce7", // green-100
  success: "#22c55e", // green-500
  successLight: "#dcfce7", // green-100
  warning: "#f97316", // orange-500
  error: "#ef4444", // red-500
  errorLight: "#fee2e2", // red-100

  card: "#ffffff", // bg-white
  cardSecondary: "#f9fafb", // bg-gray-50

  input: "#ffffff", // bg-white
  inputBorder: "#d1d5db", // border-gray-300
  placeholder: "#9ca3af", // text-gray-400
};

const darkColors: ThemeColors = {
  background: "#111827", // bg-gray-900
  surface: "#1f2937", // bg-gray-800
  surfaceSecondary: "#374151", // bg-gray-700

  text: "#f9fafb", // text-gray-50
  textSecondary: "#d1d5db", // text-gray-300
  textMuted: "#9ca3af", // text-gray-400

  border: "#374151", // border-gray-700
  borderLight: "#4b5563", // border-gray-600

  primary: "#22c55e", // green-500 (keep same for brand consistency)
  primaryLight: "#064e3b", // green-900
  success: "#22c55e", // green-500
  successLight: "#064e3b", // green-900
  warning: "#f97316", // orange-500
  error: "#ef4444", // red-500
  errorLight: "#7f1d1d", // red-900

  card: "#1f2937", // bg-gray-800
  cardSecondary: "#111827", // bg-gray-900

  input: "#374151", // bg-gray-700
  inputBorder: "#4b5563", // border-gray-600
  placeholder: "#6b7280", // text-gray-500
};

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      isDarkMode: false,
      colors: lightColors,

      toggleTheme: () => {
        const { isDarkMode } = get();
        const newIsDarkMode = !isDarkMode;
        set({
          isDarkMode: newIsDarkMode,
          colors: newIsDarkMode ? darkColors : lightColors,
        });
      },

      setTheme: (isDark: boolean) => {
        set({
          isDarkMode: isDark,
          colors: isDark ? darkColors : lightColors,
        });
      },
    }),
    {
      name: "theme-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
