import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { CalendarHeart, FolderHeart, Home, MessageCircleHeart, UserRound } from "lucide-react-native";
import { spacing } from "../theme/spacing";
import { elevation } from "../theme/shadows";
import { useAppTheme } from "../theme/themeStore";
import { Text } from "./Text";
import { tap } from "./haptics";
import { useKeyboardVisible } from "./useKeyboardVisible";

type IconType = React.ComponentType<{ size: number; color: string; strokeWidth?: number }>;

const tabMeta: Record<string, { label: string; Icon: IconType }> = {
  today: { label: "Today", Icon: Home },
  visit: { label: "Visit", Icon: CalendarHeart },
  coach: { label: "Coach", Icon: MessageCircleHeart },
  records: { label: "Records", Icon: FolderHeart },
  me: { label: "Me", Icon: UserRound }
};

type Props = {
  state: { index: number; routes: Array<{ key: string; name: string }> };
  navigation: { emit: (e: any) => any; navigate: (name: string) => void };
};

/** Floating tab bar; the coach sits raised in the centre as the app's signature action. */
export function TabBar({ state, navigation }: Props) {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const keyboardOpen = useKeyboardVisible();

  if (keyboardOpen) return null;

  return (
    <View pointerEvents="box-none" style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      <View style={[styles.bar, { backgroundColor: colors.surface, borderColor: colors.border }, elevation(3, colors.shadow)]}>
        {state.routes.map((route, index) => {
          const meta = tabMeta[route.name];
          if (!meta) return null;
          const focused = state.index === index;
          const isCoach = route.name === "coach";

          const onPress = () => {
            const event = navigation.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) {
              tap();
              navigation.navigate(route.name);
            }
          };

          if (isCoach) {
            return (
              <Pressable
                key={route.key}
                onPress={onPress}
                accessibilityRole="tab"
                accessibilityState={{ selected: focused }}
                accessibilityLabel="AI Coach"
                style={styles.coachSlot}
              >
                <LinearGradient
                  colors={[colors.primaryGlow, colors.primary]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={[styles.coachButton, { borderColor: colors.background }, elevation(2, colors.shadow)]}
                >
                  <meta.Icon size={28} color={colors.white} />
                </LinearGradient>
                <Text variant="caption" style={{ color: focused ? colors.primary : colors.textMuted, fontWeight: "600" }}>
                  {meta.label}
                </Text>
              </Pressable>
            );
          }

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={meta.label}
              style={styles.tab}
            >
              <View style={[styles.iconPill, focused && { backgroundColor: colors.primaryLight }]}>
                <meta.Icon size={22} color={focused ? colors.primary : colors.textMuted} strokeWidth={focused ? 2.4 : 2} />
              </View>
              <Text variant="caption" style={{ color: focused ? colors.primary : colors.textMuted, fontWeight: focused ? "700" : "500" }}>
                {meta.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: spacing.md
  },
  bar: {
    flexDirection: "row",
    alignItems: "flex-end",
    borderRadius: 26,
    borderWidth: 1,
    paddingHorizontal: spacing.xs,
    paddingTop: 8,
    paddingBottom: 8
  },
  tab: {
    flex: 1,
    alignItems: "center",
    gap: 2,
    minHeight: 52,
    justifyContent: "flex-end"
  },
  iconPill: {
    width: 52,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center"
  },
  coachSlot: {
    flex: 1,
    alignItems: "center",
    gap: 2
  },
  coachButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 4,
    alignItems: "center",
    justifyContent: "center",
    marginTop: -30
  }
});
