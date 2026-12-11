import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { spacing } from "../theme/spacing";
import { elevation } from "../theme/shadows";
import { useAppTheme } from "../theme/themeStore";
import { Text } from "./Text";
import { tap } from "./haptics";

type Option<T extends string> = { value: T; label: string; count?: number };

type Props<T extends string> = {
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
};

export function Segmented<T extends string>({ options, value, onChange }: Props<T>) {
  const { colors } = useAppTheme();

  return (
    <View style={[styles.track, { backgroundColor: colors.primaryLight }]} accessibilityRole="tablist">
      {options.map((option) => {
        const active = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => {
              if (!active) tap();
              onChange(option.value);
            }}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            style={[
              styles.segment,
              active && [{ backgroundColor: colors.surface }, elevation(1, colors.shadow)]
            ]}
          >
            <Text
              variant="label"
              numberOfLines={1}
              style={{ color: active ? colors.primary : colors.primaryDark }}
            >
              {option.label}
              {option.count !== undefined ? ` ${option.count}` : ""}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: "row",
    borderRadius: spacing.radiusMd,
    padding: 4,
    gap: 4
  },
  segment: {
    flex: 1,
    minHeight: 42,
    borderRadius: spacing.radiusSm,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.sm
  }
});
