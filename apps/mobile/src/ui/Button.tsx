import React, { useRef } from "react";
import { ActivityIndicator, Animated, Pressable, StyleProp, StyleSheet, View, ViewStyle } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { spacing } from "../theme/spacing";
import { elevation } from "../theme/shadows";
import { useAppTheme } from "../theme/themeStore";
import { Text } from "./Text";
import { tap } from "./haptics";

type Variant = "primary" | "soft" | "ghost" | "danger" | "outline";

type Props = {
  title: string;
  onPress: () => void;
  variant?: Variant;
  icon?: React.ReactNode;
  loading?: boolean;
  disabled?: boolean;
  size?: "md" | "lg";
  style?: StyleProp<ViewStyle>;
  accessibilityHint?: string;
};

export function Button({
  title,
  onPress,
  variant = "primary",
  icon,
  loading = false,
  disabled = false,
  size = "lg",
  style,
  accessibilityHint
}: Props) {
  const { colors } = useAppTheme();
  const scale = useRef(new Animated.Value(1)).current;
  const inactive = disabled || loading;

  const animate = (to: number) =>
    Animated.spring(scale, { toValue: to, useNativeDriver: true, speed: 40, bounciness: 6 }).start();

  const palette: Record<Variant, { bg: string; fg: string; border?: string }> = {
    primary: { bg: colors.primary, fg: colors.white },
    soft: { bg: colors.primaryLight, fg: colors.primaryDark },
    ghost: { bg: "transparent", fg: colors.primary },
    danger: { bg: colors.errorSoft, fg: colors.alertRed, border: colors.alertRed },
    outline: { bg: colors.surface, fg: colors.textMain, border: colors.borderStrong }
  };
  const p = palette[variant];
  const height = size === "lg" ? 56 : 46;

  const content = (
    <View style={styles.row}>
      {loading ? (
        <ActivityIndicator color={p.fg} />
      ) : (
        <>
          {icon}
          <Text variant="subtitle" style={{ color: p.fg, fontWeight: "600" }}>
            {title}
          </Text>
        </>
      )}
    </View>
  );

  return (
    <Animated.View style={[{ transform: [{ scale }] }, inactive && styles.disabled, style]}>
      <Pressable
        onPress={() => {
          tap();
          onPress();
        }}
        onPressIn={() => animate(0.97)}
        onPressOut={() => animate(1)}
        disabled={inactive}
        accessibilityRole="button"
        accessibilityState={{ disabled: inactive, busy: loading }}
        accessibilityHint={accessibilityHint}
        style={[
          styles.base,
          { minHeight: height, backgroundColor: p.bg, borderColor: p.border ?? "transparent" },
          variant === "primary" && elevation(2, colors.shadow)
        ]}
      >
        {variant === "primary" ? (
          <LinearGradient
            colors={[colors.primaryGlow, colors.primary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[StyleSheet.absoluteFill, { borderRadius: spacing.radiusMd }]}
          />
        ) : null}
        {content}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: spacing.radiusMd,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
    overflow: "hidden"
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm
  },
  disabled: {
    opacity: 0.5
  }
});
