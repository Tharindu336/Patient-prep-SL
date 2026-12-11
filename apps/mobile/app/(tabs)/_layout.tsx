import React, { useEffect } from "react";
import { Tabs, router } from "expo-router";
import { useAuthStore } from "../../src/stores/authStore";
import { useHealthStore } from "../../src/stores/healthStore";
import { useProfileStore } from "../../src/stores/profileStore";
import { TabBar } from "../../src/ui/TabBar";

export default function TabLayout() {
  const user = useAuthStore((s) => s.user);
  const hasCheckedAuth = useAuthStore((s) => s.hasCheckedAuth);
  const loadHealth = useHealthStore((s) => s.load);
  const loadedUid = useHealthStore((s) => s.uid);
  const listenProfile = useProfileStore((s) => s.listenProfile);

  useEffect(() => {
    if (!user) return;
    if (loadedUid !== user.uid) void loadHealth(user.uid);
    return listenProfile(user.uid);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid]);

  useEffect(() => {
    if (hasCheckedAuth && !user) router.replace("/auth");
  }, [hasCheckedAuth, user]);

  return (
    <Tabs
      tabBar={(props) => <TabBar {...(props as any)} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen name="today" />
      <Tabs.Screen name="visit" />
      <Tabs.Screen name="coach" />
      <Tabs.Screen name="records" />
      <Tabs.Screen name="me" />
    </Tabs>
  );
}
