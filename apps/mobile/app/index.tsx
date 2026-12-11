import React, { useEffect } from "react";
import { ActivityIndicator, Image, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { useAuthStore } from "../src/stores/authStore";
import { useHealthStore } from "../src/stores/healthStore";
import { hasSeenOnboarding } from "../src/lib/onboarding";

const BRAND_BLUE = "#316F9E";

/** Launch gate: continues the native splash, then routes to onboarding, sign-in or Today. */
export default function Launch() {
  const user = useAuthStore((s) => s.user);
  const hasCheckedAuth = useAuthStore((s) => s.hasCheckedAuth);
  const loadHealth = useHealthStore((s) => s.load);

  useEffect(() => {
    if (!hasCheckedAuth) return;
    let cancelled = false;

    (async () => {
      if (user) {
        await loadHealth(user.uid);
        if (!cancelled) router.replace("/today");
        return;
      }
      const seen = await hasSeenOnboarding();
      if (!cancelled) router.replace(seen ? "/auth" : "/onboarding");
    })();

    return () => {
      cancelled = true;
    };
  }, [hasCheckedAuth, user, loadHealth]);

  return (
    <View style={styles.root}>
      <Image source={require("../assets/splash-icon.png")} style={styles.logo} resizeMode="contain" />
      <ActivityIndicator color="#FFFFFF" style={styles.spinner} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: BRAND_BLUE,
    alignItems: "center",
    justifyContent: "center"
  },
  logo: {
    width: 220,
    height: 220
  },
  spinner: {
    position: "absolute",
    bottom: 96
  }
});
