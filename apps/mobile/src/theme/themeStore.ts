import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { colors as lightColors } from "./colors";

export type ThemeMode = "light" | "dark";

export const darkColors: typeof lightColors = {
  background: "#081A2C",
  backgroundDeep: "#0B2540",
  surface: "#102A44",
  surfaceSoft: "#16334F",
  surfaceRaised: "#173A5A",
  primary: "#6CB8F5",
  primaryDark: "#CFE8FC",
  primaryLight: "#183F63",
  primaryGlow: "#2C6FB0",
  secondary: "#4FD1C5",
  secondarySoft: "#123F3E",
  coachTint: "#133556",
  alertRed: "#FF7A7F",
  errorSoft: "#3A1C25",
  warning: "#F5B65A",
  warningSoft: "#3A2C14",
  textMain: "#F2F8FD",
  textMuted: "#A9C2D8",
  textFaint: "#7A94AC",
  border: "#21466A",
  borderStrong: "#2F5E8A",
  shadow: "#000000",
  overlay: "rgba(2, 10, 20, 0.6)",
  white: "#FFFFFF"
};

type ThemeStore = {
  mode: ThemeMode;
  hasHydrated: boolean;
  hydrate: () => Promise<void>;
  toggleMode: () => void;
};

const THEME_STORAGE_KEY = "patientprep.themeMode";

export const useThemeStore = create<ThemeStore>((set) => ({
  mode: "light",
  hasHydrated: false,
  hydrate: async () => {
    try {
      const savedMode = await AsyncStorage.getItem(THEME_STORAGE_KEY);

      if (savedMode === "light" || savedMode === "dark") {
        set({ mode: savedMode, hasHydrated: true });
        return;
      }
    } finally {
      set({ hasHydrated: true });
    }
  },
  toggleMode: () =>
    set((state) => ({
      mode: state.mode === "light" ? "dark" : "light"
    }))
}));

useThemeStore.subscribe((state, previousState) => {
  if (!state.hasHydrated || state.mode === previousState.mode) return;
  void AsyncStorage.setItem(THEME_STORAGE_KEY, state.mode);
});

export function useAppTheme() {
  const mode = useThemeStore((state) => state.mode);
  const toggleMode = useThemeStore((state) => state.toggleMode);

  return {
    mode,
    isDark: mode === "dark",
    colors: mode === "dark" ? darkColors : lightColors,
    toggleMode
  };
}
