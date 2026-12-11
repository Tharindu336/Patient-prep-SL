import React from "react";
import { Text as RNText, StyleSheet, TextProps as RNTextProps, TextStyle } from "react-native";
import { familyForWeight, typography } from "../theme/typography";
import { useAppTheme } from "../theme/themeStore";

export type TextVariant = keyof typeof typography;

export type TextProps = RNTextProps & {
  variant?: TextVariant;
  tone?: "main" | "muted" | "faint" | "primary" | "success" | "danger" | "inverse";
};

/**
 * App-wide text. Maps fontWeight onto the matching Lexend file (Android can't synthesise
 * weights for custom fonts) and caps font scaling so layouts survive large accessibility sizes.
 */
export function Text({ variant = "body", tone = "main", style, ...rest }: TextProps) {
  const { colors } = useAppTheme();
  const toneColor = {
    main: colors.textMain,
    muted: colors.textMuted,
    faint: colors.textFaint,
    primary: colors.primary,
    success: colors.secondary,
    danger: colors.alertRed,
    inverse: colors.white
  }[tone];

  const flat = (StyleSheet.flatten([typography[variant], { color: toneColor }, style]) ?? {}) as TextStyle;
  const { fontWeight, fontFamily, ...others } = flat;

  return (
    <RNText
      maxFontSizeMultiplier={1.5}
      {...rest}
      style={[others, { fontFamily: fontFamily ?? familyForWeight(fontWeight) }]}
    />
  );
}
