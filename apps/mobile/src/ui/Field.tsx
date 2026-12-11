import React, { forwardRef, useState } from "react";
import { StyleSheet, TextInput, TextInputProps, View } from "react-native";
import { spacing } from "../theme/spacing";
import { fontFamilies } from "../theme/typography";
import { useAppTheme } from "../theme/themeStore";
import { Text } from "./Text";

type Props = TextInputProps & {
  label: string;
  hint?: string;
  error?: string;
  icon?: React.ReactNode;
};

export const Field = forwardRef<TextInput, Props>(function Field(
  { label, hint, error, icon, style, multiline, onFocus, onBlur, ...props },
  ref
) {
  const { colors } = useAppTheme();
  const [focused, setFocused] = useState(false);
  const borderColor = error ? colors.alertRed : focused ? colors.primary : colors.border;

  return (
    <View style={styles.wrapper}>
      <Text variant="label">{label}</Text>
      <View
        style={[
          styles.well,
          {
            backgroundColor: focused ? colors.surface : colors.surfaceSoft,
            borderColor,
            minHeight: multiline ? 104 : 54,
            alignItems: multiline ? "flex-start" : "center"
          }
        ]}
      >
        {icon ? <View style={multiline ? styles.iconTop : undefined}>{icon}</View> : null}
        <TextInput
          ref={ref}
          placeholderTextColor={colors.textFaint}
          selectionColor={colors.primary}
          multiline={multiline}
          accessibilityLabel={label}
          maxFontSizeMultiplier={1.5}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={[
            styles.input,
            { color: colors.textMain, textAlignVertical: multiline ? "top" : "center" },
            style
          ]}
          {...props}
        />
      </View>
      {error ? (
        <Text variant="small" tone="danger">
          {error}
        </Text>
      ) : hint ? (
        <Text variant="small" tone="muted">
          {hint}
        </Text>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  wrapper: {
    gap: spacing.sm
  },
  well: {
    flexDirection: "row",
    gap: spacing.sm,
    borderWidth: 1.5,
    borderRadius: spacing.radiusMd,
    paddingHorizontal: spacing.md
  },
  iconTop: {
    paddingTop: 15
  },
  input: {
    flex: 1,
    fontFamily: fontFamilies.regular,
    fontSize: 16,
    paddingVertical: 14
  }
});
