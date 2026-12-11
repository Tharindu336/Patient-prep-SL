import React from "react";
import { Alert, Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Check, ChevronRight, FileHeart, Trash2 } from "lucide-react-native";
import { entryRoute, prepSteps, readiness } from "../../src/lib/prep";
import { useHealthStore } from "../../src/stores/healthStore";
import { spacing } from "../../src/theme/spacing";
import { useAppTheme } from "../../src/theme/themeStore";
import { Disclaimer, IconButton, Page, Text, haptics } from "../../src/ui";

export default function Visit() {
  const { colors } = useAppTheme();
  const data = useHealthStore((s) => s.data);
  const deleteAppointment = useHealthStore((s) => s.deleteAppointment);
  const steps = prepSteps(data);
  const score = readiness(data);
  const appointment = data.appointments[0];
  const allDone = steps.every((s) => s.done);

  function confirmRemoveVisit() {
    if (!appointment) return;
    haptics.warn();
    Alert.alert("Remove this visit?", `Your visit with ${appointment.doctorName} will be removed. Your symptoms, medicines and questions stay.`, [
      { text: "Keep", style: "cancel" },
      { text: "Remove", style: "destructive", onPress: () => void deleteAppointment(appointment.id) }
    ]);
  }

  return (
    <Page
      title="Your visit"
      subtitle={allDone ? "Everything's ready. Open your summary at the clinic." : `${score}% prepared. Work through the steps in any order.`}
      tabBarSpace
    >
      <View style={[styles.meter, { backgroundColor: colors.primaryLight }]} accessibilityElementsHidden>
        <View style={[styles.meterFill, { width: `${score}%`, backgroundColor: allDone ? colors.secondary : colors.primary }]} />
      </View>

      <View style={styles.timeline}>
        {steps.map((step, index) => (
          <View key={step.kind} style={styles.stepRow}>
            {/* rail */}
            <View style={styles.rail}>
              <View
                style={[
                  styles.marker,
                  step.done
                    ? { backgroundColor: colors.secondary, borderColor: colors.secondary }
                    : { backgroundColor: colors.surface, borderColor: colors.borderStrong }
                ]}
              >
                {step.done ? (
                  <Check size={18} color={colors.white} strokeWidth={3} />
                ) : (
                  <Text variant="label" tone="muted">
                    {index + 1}
                  </Text>
                )}
              </View>
              <View style={[styles.line, { backgroundColor: step.done ? colors.secondary : colors.border }]} />
            </View>

            {/* card */}
            <Pressable
              onPress={() => {
                haptics.tap();
                router.push(
                  step.kind === "appointment"
                    ? entryRoute("appointment", appointment?.id)
                    : step.done
                      ? (`/records?tab=${step.kind}` as const)
                      : entryRoute(step.kind)
                );
              }}
              accessibilityRole="button"
              accessibilityLabel={`Step ${index + 1}: ${step.title}. ${step.done ? "Done." : "Not done yet."} ${step.detail}`}
              style={({ pressed }) => [
                styles.stepCard,
                { backgroundColor: colors.surface, borderColor: step.done ? colors.secondarySoft : colors.border },
                pressed && { opacity: 0.85 }
              ]}
            >
              <View style={{ flex: 1, gap: 2 }}>
                <Text variant="subtitle" style={{ fontWeight: "600" }}>
                  {step.title}
                </Text>
                <Text variant="small" tone="muted">
                  {step.detail}
                </Text>
              </View>
              {step.kind === "appointment" && appointment ? (
                <IconButton icon={<Trash2 size={18} color={colors.alertRed} />} label="Remove visit" tone="danger" size={40} onPress={confirmRemoveVisit} />
              ) : (
                <View style={[styles.cta, { backgroundColor: step.done ? colors.secondarySoft : colors.primaryLight }]}>
                  <Text variant="caption" style={{ color: step.done ? colors.secondary : colors.primaryDark, fontWeight: "700" }}>
                    {step.done ? "Review" : step.cta}
                  </Text>
                </View>
              )}
            </Pressable>
          </View>
        ))}

        {/* finish */}
        <View style={styles.stepRow}>
          <View style={styles.rail}>
            <View style={[styles.marker, { backgroundColor: allDone ? colors.primary : colors.surface, borderColor: allDone ? colors.primary : colors.borderStrong }]}>
              <FileHeart size={18} color={allDone ? colors.white : colors.textMuted} />
            </View>
          </View>
          <Pressable
            onPress={() => router.push("/summary")}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.stepCard,
              { backgroundColor: allDone ? colors.primary : colors.surface, borderColor: allDone ? colors.primary : colors.border },
              pressed && { opacity: 0.85 }
            ]}
          >
            <View style={{ flex: 1, gap: 2 }}>
              <Text variant="subtitle" style={{ fontWeight: "600", color: allDone ? colors.white : colors.textMain }}>
                Doctor summary
              </Text>
              <Text variant="small" style={{ color: allDone ? "rgba(255,255,255,0.88)" : colors.textMuted }}>
                One page to show or share at the start of your visit
              </Text>
            </View>
            <ChevronRight size={22} color={allDone ? colors.white : colors.textFaint} />
          </Pressable>
        </View>
      </View>

      <Disclaimer />
    </Page>
  );
}

const styles = StyleSheet.create({
  meter: {
    height: 10,
    borderRadius: 5,
    overflow: "hidden"
  },
  meterFill: {
    height: "100%",
    borderRadius: 5
  },
  timeline: {
    marginTop: spacing.sm
  },
  stepRow: {
    flexDirection: "row",
    gap: spacing.md
  },
  rail: {
    width: 36,
    alignItems: "center"
  },
  marker: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    marginTop: spacing.md
  },
  line: {
    flex: 1,
    width: 2,
    marginVertical: 4
  },
  stepCard: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    borderWidth: 1.5,
    borderRadius: spacing.radiusLg,
    padding: spacing.md,
    marginBottom: spacing.md
  },
  cta: {
    borderRadius: spacing.radiusFull,
    paddingHorizontal: 12,
    paddingVertical: 7
  }
});
