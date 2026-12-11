import React, { useEffect } from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import {
  Lexend_400Regular,
  Lexend_500Medium,
  Lexend_600SemiBold,
  Lexend_700Bold,
  useFonts
} from "@expo-google-fonts/lexend";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useAuthStore } from "../src/stores/authStore";
import { useHealthStore } from "../src/stores/healthStore";
import { useAppTheme, useThemeStore } from "../src/theme/themeStore";

void SplashScreen.preventAutoHideAsync().catch(() => undefined);

export default function RootLayout() {
  const listen = useAuthStore((state) => state.listen);
  const hydrateTheme = useThemeStore((state) => state.hydrate);
  const themeReady = useThemeStore((state) => state.hasHydrated);
  const { isDark, colors } = useAppTheme();
  const [fontsLoaded, fontError] = useFonts({
    Lexend_400Regular,
    Lexend_500Medium,
    Lexend_600SemiBold,
    Lexend_700Bold
  });

  const uid = useAuthStore((state) => state.user?.uid);
  const loadedUid = useHealthStore((state) => state.uid);
  const loadHealth = useHealthStore((state) => state.load);

  useEffect(() => listen(), [listen]);

  // Load this user's on-device records for every route (deep links included).
  useEffect(() => {
    if (uid && uid !== loadedUid) void loadHealth(uid);
  }, [uid, loadedUid, loadHealth]);

  useEffect(() => {
    void hydrateTheme();
  }, [hydrateTheme]);

  const ready = (fontsLoaded || !!fontError) && themeReady;

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync().catch(() => undefined);
  }, [ready]);

  if (!ready) return null;

  return (
    <SafeAreaProvider>
      <StatusBar style={isDark ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: "slide_from_right",
          contentStyle: { backgroundColor: colors.background }
        }}
      >
        <Stack.Screen name="index" options={{ animation: "fade" }} />
        <Stack.Screen name="onboarding" options={{ animation: "fade" }} />
        <Stack.Screen name="auth" options={{ animation: "fade" }} />
        <Stack.Screen name="(tabs)" options={{ animation: "fade" }} />
        <Stack.Screen
          name="entry/[kind]"
          options={{
            presentation: "transparentModal",
            animation: "slide_from_bottom",
            contentStyle: { backgroundColor: "transparent" }
          }}
        />
        <Stack.Screen name="summary" />
        <Stack.Screen name="privacy-policy" />
      </Stack>
    </SafeAreaProvider>
  );
}
