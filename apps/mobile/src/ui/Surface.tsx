import React from "react";
import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";
import { spacing } from "../theme/spacing";
import { elevation } from "../theme/shadows";
import { useAppTheme } from "../theme/themeStore";

type Props = {
  children: React.ReactNode;
  tone?: "paper" | "tint" | "quiet" | "danger" | "success";
  raised?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Surface({ children, tone = "paper", raised = true, style }: Props) {
  const { colors } = useAppTheme();
  const bg = {
    paper: colors.surface,
    tint: colors.coachTint,
    quiet: colors.surfaceSoft,
    danger: colors.errorSoft,
    success: colors.secondarySoft
  }[tone];

  return (
    <View
      style={[
        styles.base,
        { backgroundColor: bg, borderColor: tone === "paper" ? colors.border : "transparent" },
        raised && tone === "paper" && elevation(1, colors.shadow),
        style
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: spacing.radiusLg,
    borderWidth: 1,
    padding: spacing.card,
    gap: spacing.sm
  }
});
