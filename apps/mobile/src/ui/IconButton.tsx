import React from "react";
import { Pressable, StyleProp, StyleSheet, ViewStyle } from "react-native";
import { useAppTheme } from "../theme/themeStore";
import { tap } from "./haptics";

type Props = {
  icon: React.ReactNode;
  onPress: () => void;
  label: string;
  tone?: "plain" | "tint" | "danger";
  size?: number;
  style?: StyleProp<ViewStyle>;
};

/** Round icon-only button with a 44dp minimum touch target and a spoken label. */
export function IconButton({ icon, onPress, label, tone = "plain", size = 44, style }: Props) {
  const { colors } = useAppTheme();
  const bg = { plain: colors.surface, tint: colors.primaryLight, danger: colors.errorSoft }[tone];
  const border = { plain: colors.border, tint: "transparent", danger: "transparent" }[tone];

  return (
    <Pressable
      onPress={() => {
        tap();
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      style={({ pressed }) => [
        styles.base,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: bg, borderColor: border },
        pressed && { opacity: 0.7, transform: [{ scale: 0.94 }] },
        style
      ]}
    >
      {icon}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1
  }
});
