import React from "react";
import { Pressable, StyleProp, StyleSheet, View, ViewStyle } from "react-native";
import { Lock, TriangleAlert } from "lucide-react-native";
import { spacing } from "../theme/spacing";
import { useAppTheme } from "../theme/themeStore";
import { Text } from "./Text";
import { tap } from "./haptics";

/** Section heading with an optional trailing action. */
export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.sectionHeader}>
      <Text variant="title" accessibilityRole="header">
        {title}
      </Text>
      {action && onAction ? (
        <Text
          variant="label"
          tone="primary"
          onPress={() => {
            tap();
            onAction();
          }}
          accessibilityRole="button"
          suppressHighlighting
        >
          {action}
        </Text>
      ) : null}
    </View>
  );
}

export function Pill({
  label,
  selected = false,
  onPress,
  icon
}: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: React.ReactNode;
}) {
  const { colors } = useAppTheme();
  return (
    <Pressable
      onPress={
        onPress
          ? () => {
              tap();
              onPress();
            }
          : undefined
      }
      accessibilityRole={onPress ? "button" : "text"}
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.pill,
        {
          backgroundColor: selected ? colors.primary : colors.surface,
          borderColor: selected ? colors.primary : colors.border
        },
        pressed && { opacity: 0.75 }
      ]}
    >
      {icon}
      <Text variant="label" style={{ color: selected ? colors.white : colors.textMain }}>
        {label}
      </Text>
    </Pressable>
  );
}

/** Small "on this device" marker used wherever health data is shown. */
export function DeviceOnly() {
  const { colors } = useAppTheme();
  return (
    <View style={styles.deviceOnly}>
      <Lock size={13} color={colors.secondary} />
      <Text variant="caption" tone="success">
        On this device
      </Text>
    </View>
  );
}

export function Disclaimer({ style }: { style?: StyleProp<ViewStyle> }) {
  const { colors } = useAppTheme();
  return (
    <View style={[styles.disclaimer, { backgroundColor: colors.warningSoft }, style]}>
      <TriangleAlert size={18} color={colors.warning} />
      <Text variant="small" style={{ flex: 1, color: colors.textMain }}>
        PatientPrep helps you prepare. It doesn't diagnose or replace your doctor. For sudden or severe
        symptoms, call 1990 or go to the nearest hospital.
      </Text>
    </View>
  );
}

export function EmptyState({
  icon,
  title,
  body,
  action
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
  action?: React.ReactNode;
}) {
  const { colors } = useAppTheme();
  return (
    <View style={[styles.empty, { borderColor: colors.borderStrong }]}>
      <View style={[styles.emptyIcon, { backgroundColor: colors.primaryLight }]}>{icon}</View>
      <Text variant="subtitle" style={{ textAlign: "center", fontWeight: "600" }}>
        {title}
      </Text>
      <Text variant="small" tone="muted" style={{ textAlign: "center", maxWidth: 300 }}>
        {body}
      </Text>
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  sectionHeader: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    marginTop: spacing.sm
  },
  pill: {
    minHeight: 40,
    borderRadius: spacing.radiusFull,
    borderWidth: 1.5,
    paddingHorizontal: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: 6
  },
  deviceOnly: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4
  },
  disclaimer: {
    flexDirection: "row",
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: spacing.radiusMd,
    alignItems: "flex-start"
  },
  empty: {
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderRadius: spacing.radiusLg,
    padding: spacing.lg,
    alignItems: "center",
    gap: spacing.sm
  },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.xs
  }
});
