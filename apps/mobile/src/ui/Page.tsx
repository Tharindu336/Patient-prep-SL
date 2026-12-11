import React from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
import { spacing } from "../theme/spacing";
import { useAppTheme } from "../theme/themeStore";
import { IconButton } from "./IconButton";
import { Text } from "./Text";

type Props = {
  title?: string;
  subtitle?: string;
  back?: boolean;
  action?: React.ReactNode;
  children: React.ReactNode;
  /** Leave room for the floating tab bar. */
  tabBarSpace?: boolean;
  scroll?: boolean;
  footer?: React.ReactNode;
};

/** Screen shell: sky-gradient backdrop, left-aligned large title, keyboard-safe scroll. */
export function Page({
  title,
  subtitle,
  back = false,
  action,
  children,
  tabBarSpace = false,
  scroll = true,
  footer
}: Props) {
  const { colors } = useAppTheme();

  const header =
    title || back || action ? (
      <View style={styles.header}>
        {back || action ? (
        <View style={styles.topRow}>
          {back ? (
            <IconButton
              icon={<ChevronLeft size={24} color={colors.textMain} />}
              label="Go back"
              onPress={() => (router.canGoBack() ? router.back() : router.replace("/today"))}
            />
          ) : (
            <View />
          )}
          {action}
        </View>
        ) : (
          <View style={{ height: spacing.lg }} />
        )}
        {title ? (
          <Text variant="display" accessibilityRole="header">
            {title}
          </Text>
        ) : null}
        {subtitle ? (
          <Text variant="body" tone="muted" style={styles.subtitle}>
            {subtitle}
          </Text>
        ) : null}
      </View>
    ) : null;

  const bottomPad = tabBarSpace ? 132 : spacing.xl;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={[colors.backgroundDeep, colors.background]}
        style={styles.sky}
        pointerEvents="none"
      />
      <SafeAreaView style={styles.root} edges={["top", "left", "right"]}>
        <KeyboardAvoidingView
          style={styles.root}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          {scroll ? (
            <ScrollView
              contentContainerStyle={[styles.content, { paddingBottom: bottomPad }]}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {header}
              {children}
            </ScrollView>
          ) : (
            <View style={[styles.root, styles.contentFixed]}>
              {header}
              {children}
            </View>
          )}
          {footer ? (
            <SafeAreaView edges={["bottom"]} style={[styles.footer, { backgroundColor: colors.background, borderTopColor: colors.border }]}>
              {footer}
            </SafeAreaView>
          ) : null}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1
  },
  sky: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 320
  },
  content: {
    paddingHorizontal: spacing.screen,
    gap: spacing.md
  },
  contentFixed: {
    paddingHorizontal: spacing.screen
  },
  header: {
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
    gap: spacing.xs
  },
  topRow: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.xs
  },
  subtitle: {
    maxWidth: 520
  },
  footer: {
    paddingHorizontal: spacing.screen,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    borderTopWidth: 1
  }
});
