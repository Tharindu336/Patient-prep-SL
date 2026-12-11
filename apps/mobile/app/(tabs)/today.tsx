import React from "react";
import { Linking, Pressable, StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import {
  CalendarClock,
  ChevronRight,
  CircleCheck,
  FileHeart,
  HelpCircle,
  MapPin,
  Phone,
  Pill,
  Plus,
  Stethoscope
} from "lucide-react-native";
import { EMERGENCY_NUMBERS } from "../../src/config";
import { countdown, entryRoute, firstName, greeting, initials, prepSteps, readiness } from "../../src/lib/prep";
import { useAuthStore } from "../../src/stores/authStore";
import { useHealthStore } from "../../src/stores/healthStore";
import { spacing } from "../../src/theme/spacing";
import { elevation } from "../../src/theme/shadows";
import { useAppTheme } from "../../src/theme/themeStore";
import { Button, Page, ProgressRing, SectionHeader, Surface, Text, haptics } from "../../src/ui";

export default function Today() {
  const { colors } = useAppTheme();
  const user = useAuthStore((s) => s.user);
  const data = useHealthStore((s) => s.data);

  const appointment = data.appointments[0];
  const score = readiness(data);
  const next = prepSteps(data).find((step) => !step.done);
  const when = countdown(appointment?.startsAt);
  const today = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

  return (
    <Page tabBarSpace>
      {/* Greeting */}
      <View style={styles.greetRow}>
        <View style={{ flex: 1 }}>
          <Text variant="small" tone="muted">
            {today}
          </Text>
          <Text variant="headline" accessibilityRole="header">
            {greeting()}, {firstName(user?.fullName)}
          </Text>
        </View>
        <Pressable
          onPress={() => router.push("/me")}
          accessibilityRole="button"
          accessibilityLabel="Open your profile"
          style={[styles.avatar, { backgroundColor: colors.primaryLight }]}
        >
          <Text variant="subtitle" tone="primary" style={{ fontWeight: "700" }}>
            {initials(user?.fullName)}
          </Text>
        </Pressable>
      </View>

      {/* Visit Pass */}
      <View style={[styles.passShadow, elevation(3, colors.shadow)]}>
        <LinearGradient
          colors={["#4FA3E8", "#1A73C8", "#125FA8"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.pass}
        >
          {appointment ? (
            <Pressable
              onPress={() => router.push(entryRoute("appointment", appointment.id))}
              accessibilityRole="button"
              accessibilityLabel={`Your visit with ${appointment.doctorName}. Tap to edit.`}
            >
              <View style={styles.passTop}>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text variant="caption" style={styles.passFaint}>
                    Next visit
                  </Text>
                  <Text variant="headline" tone="inverse" numberOfLines={2}>
                    {appointment.doctorName}
                  </Text>
                  <Text variant="body" style={styles.passSoft}>
                    {appointment.specialty}
                  </Text>
                  {appointment.location !== "Not specified" ? (
                    <View style={styles.passLine}>
                      <MapPin size={15} color="rgba(255,255,255,0.85)" />
                      <Text variant="small" style={styles.passSoft} numberOfLines={1}>
                        {appointment.location}
                      </Text>
                    </View>
                  ) : null}
                </View>
                <ProgressRing value={score} onDark size={96} stroke={9} />
              </View>
              <Perforation />
              <View style={styles.passBottom}>
                <View style={[styles.passLine, { flex: 1 }]}>
                  <CalendarClock size={18} color={colors.white} />
                  <Text variant="label" tone="inverse" numberOfLines={2} style={{ flex: 1 }}>
                    {appointment.dateTime}
                  </Text>
                </View>
                {when ? (
                  <View style={styles.countdown}>
                    <Text variant="caption" style={{ color: "#0F4F8F", fontWeight: "700" }}>
                      {when}
                    </Text>
                  </View>
                ) : null}
              </View>
            </Pressable>
          ) : (
            <View style={{ gap: spacing.md }}>
              <View style={styles.passTop}>
                <View style={{ flex: 1, gap: 6 }}>
                  <Text variant="caption" style={styles.passFaint}>
                    Next visit
                  </Text>
                  <Text variant="headline" tone="inverse">
                    No visit booked yet
                  </Text>
                  <Text variant="body" style={styles.passSoft}>
                    Add your doctor and time, and we'll build your preparation around it.
                  </Text>
                </View>
                <ProgressRing value={score} onDark size={88} stroke={8} />
              </View>
              <Pressable
                onPress={() => {
                  haptics.tap();
                  router.push(entryRoute("appointment"));
                }}
                accessibilityRole="button"
                style={styles.passButton}
              >
                <Plus size={20} color="#0F4F8F" />
                <Text variant="subtitle" style={{ color: "#0F4F8F", fontWeight: "600" }}>
                  Add your visit
                </Text>
              </Pressable>
            </View>
          )}
        </LinearGradient>
      </View>

      {/* Next step */}
      {next ? (
        <Surface>
          <Text variant="caption" tone="muted">
            Your next step
          </Text>
          <Text variant="title">{next.title}</Text>
          <Text variant="body" tone="muted">
            {next.detail}
          </Text>
          <Button title={next.cta} size="md" onPress={() => router.push(entryRoute(next.kind))} style={{ marginTop: spacing.xs }} />
        </Surface>
      ) : (
        <Surface tone="success">
          <View style={styles.passLine}>
            <CircleCheck size={22} color={colors.secondary} />
            <Text variant="title">You're ready for your visit</Text>
          </View>
          <Text variant="body" tone="muted">
            Open your doctor summary and show it at the start of the consultation.
          </Text>
          <Button title="Open doctor summary" size="md" onPress={() => router.push("/summary")} style={{ marginTop: spacing.xs }} />
        </Surface>
      )}

      {/* Quick add */}
      <SectionHeader title="Quick add" />
      <View style={styles.quickRow}>
        <QuickTile icon={<Stethoscope size={26} color={colors.primary} />} label="Symptom" count={data.symptoms.length} onPress={() => router.push(entryRoute("symptom"))} />
        <QuickTile icon={<Pill size={26} color={colors.primary} />} label="Medicine" count={data.medications.length} onPress={() => router.push(entryRoute("medication"))} />
        <QuickTile icon={<HelpCircle size={26} color={colors.primary} />} label="Question" count={data.questions.length} onPress={() => router.push(entryRoute("question"))} />
      </View>

      {/* Summary link */}
      <Pressable
        onPress={() => router.push("/summary")}
        accessibilityRole="button"
        style={({ pressed }) => [styles.linkRow, { backgroundColor: colors.surface, borderColor: colors.border }, pressed && { opacity: 0.8 }]}
      >
        <View style={[styles.linkIcon, { backgroundColor: colors.secondarySoft }]}>
          <FileHeart size={22} color={colors.secondary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text variant="subtitle" style={{ fontWeight: "600" }}>
            Doctor summary
          </Text>
          <Text variant="small" tone="muted">
            {data.summaries.length ? `${data.summaries.length} saved. Share it or show it at your visit.` : "One page with everything your doctor needs"}
          </Text>
        </View>
        <ChevronRight size={22} color={colors.textFaint} />
      </Pressable>

      {/* Emergency */}
      <View style={[styles.emergency, { backgroundColor: colors.errorSoft }]}>
        <Text variant="label" tone="danger">
          Severe or sudden symptoms? Don't wait for your appointment.
        </Text>
        <View style={styles.emergencyRow}>
          {EMERGENCY_NUMBERS.map((item) => (
            <Pressable
              key={item.number}
              onPress={() => {
                haptics.warn();
                void Linking.openURL(`tel:${item.number}`);
              }}
              accessibilityRole="button"
              accessibilityLabel={`Call ${item.label}, ${item.number}`}
              style={({ pressed }) => [styles.callButton, { backgroundColor: colors.surface, borderColor: colors.alertRed }, pressed && { opacity: 0.8 }]}
            >
              <Phone size={18} color={colors.alertRed} />
              <View>
                <Text variant="subtitle" tone="danger" style={{ fontWeight: "700" }}>
                  {item.number}
                </Text>
                <Text variant="caption" tone="muted">
                  {item.label}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>
      </View>
    </Page>
  );
}

/** Ticket-style tear line with side notches cut in the page colour. */
function Perforation() {
  const { colors } = useAppTheme();
  return (
    <View style={styles.perfWrap} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={[styles.notch, styles.notchLeft, { backgroundColor: colors.background }]} />
      <View style={styles.dashes}>
        {Array.from({ length: 22 }).map((_, i) => (
          <View key={i} style={styles.dash} />
        ))}
      </View>
      <View style={[styles.notch, styles.notchRight, { backgroundColor: colors.background }]} />
    </View>
  );
}

function QuickTile({ icon, label, count, onPress }: { icon: React.ReactNode; label: string; count: number; onPress: () => void }) {
  const { colors } = useAppTheme();
  return (
    <Pressable
      onPress={() => {
        haptics.tap();
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={`Add ${label.toLowerCase()}. ${count} saved.`}
      style={({ pressed }) => [
        styles.tile,
        { backgroundColor: colors.surface, borderColor: colors.border },
        elevation(1, colors.shadow),
        pressed && { transform: [{ scale: 0.96 }] }
      ]}
    >
      <View style={[styles.tileIcon, { backgroundColor: colors.primaryLight }]}>{icon}</View>
      <Text variant="label">{label}</Text>
      <Text variant="caption" tone="muted">
        {count} saved
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  greetRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingTop: spacing.md
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center"
  },
  passShadow: {
    borderRadius: spacing.radiusXl
  },
  pass: {
    borderRadius: spacing.radiusXl,
    padding: spacing.lg,
    overflow: "hidden"
  },
  passTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md
  },
  passFaint: {
    color: "rgba(255,255,255,0.75)"
  },
  passSoft: {
    color: "rgba(255,255,255,0.9)"
  },
  passLine: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6
  },
  passBottom: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md
  },
  countdown: {
    backgroundColor: "#FFFFFF",
    borderRadius: spacing.radiusFull,
    paddingHorizontal: 12,
    paddingVertical: 6
  },
  passButton: {
    minHeight: 52,
    borderRadius: spacing.radiusMd,
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm
  },
  perfWrap: {
    height: 28,
    marginVertical: spacing.sm,
    marginHorizontal: -spacing.lg,
    justifyContent: "center"
  },
  notch: {
    position: "absolute",
    width: 24,
    height: 24,
    borderRadius: 12
  },
  notchLeft: {
    left: -12
  },
  notchRight: {
    right: -12
  },
  dashes: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg
  },
  dash: {
    width: 6,
    height: 2,
    borderRadius: 1,
    backgroundColor: "rgba(255,255,255,0.45)"
  },
  quickRow: {
    flexDirection: "row",
    gap: spacing.sm
  },
  tile: {
    flex: 1,
    borderWidth: 1,
    borderRadius: spacing.radiusLg,
    padding: spacing.md,
    gap: 4,
    alignItems: "flex-start"
  },
  tileIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6
  },
  linkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: spacing.radiusLg,
    borderWidth: 1
  },
  linkIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center"
  },
  emergency: {
    borderRadius: spacing.radiusLg,
    padding: spacing.md,
    gap: spacing.sm
  },
  emergencyRow: {
    flexDirection: "row",
    gap: spacing.sm
  },
  callButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    borderWidth: 1.5,
    borderRadius: spacing.radiusMd,
    padding: spacing.sm,
    paddingHorizontal: spacing.md
  }
});
