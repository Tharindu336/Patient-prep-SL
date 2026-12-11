import React from "react";
import { Linking, StyleSheet, View } from "react-native";
import { PRIVACY_POLICY_URL } from "../src/config";
import { PRIVACY_POLICY } from "../src/privacyPolicy";
import { spacing } from "../src/theme/spacing";
import { useAppTheme } from "../src/theme/themeStore";
import { Button, Page, Text } from "../src/ui";

export default function PrivacyPolicyScreen() {
  const { colors } = useAppTheme();

  return (
    <Page back title="Privacy policy" subtitle="What we keep, where it lives, and how to remove it.">
      <View style={[styles.doc, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        {PRIVACY_POLICY.map((section, i) => (
          <View
            key={section.heading}
            style={[styles.section, i > 0 && { borderTopWidth: 1, borderTopColor: colors.border }]}
          >
            <Text variant="subtitle" style={{ fontWeight: "600" }} accessibilityRole="header">
              {section.heading}
            </Text>
            <Text variant="body" tone="muted">
              {section.body}
            </Text>
          </View>
        ))}
      </View>
      {PRIVACY_POLICY_URL ? (
        <Button title="Open the online version" variant="ghost" onPress={() => void Linking.openURL(PRIVACY_POLICY_URL)} />
      ) : null}
    </Page>
  );
}

const styles = StyleSheet.create({
  doc: {
    borderWidth: 1,
    borderRadius: spacing.radiusLg,
    paddingHorizontal: spacing.lg
  },
  section: {
    paddingVertical: spacing.md,
    gap: spacing.sm
  }
});
