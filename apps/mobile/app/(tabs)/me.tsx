import React, { useState } from "react";
import { Alert, Modal, Pressable, StyleSheet, Switch, View } from "react-native";
import { router } from "expo-router";
import { ChevronRight, FileText, Languages, LogOut, Moon, ShieldCheck, Trash2, UserX } from "lucide-react-native";
import { LANGUAGES, type Language } from "@patientprep/shared";
import { APP_VERSION, SUPPORT_EMAIL } from "../../src/config";
import { friendlyAuthError } from "../../src/lib/authErrors";
import { initials } from "../../src/lib/prep";
import { useAuthStore } from "../../src/stores/authStore";
import { useHealthStore } from "../../src/stores/healthStore";
import { useProfileStore } from "../../src/stores/profileStore";
import { spacing } from "../../src/theme/spacing";
import { useAppTheme } from "../../src/theme/themeStore";
import { Button, Field, Page, Pill, Text, haptics } from "../../src/ui";

const languageLabels: Record<Language, string> = { English: "English", Sinhala: "සිංහල", Tamil: "தமிழ்" };

export default function Me() {
  const { colors, isDark, toggleMode } = useAppTheme();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const deleteAccount = useAuthStore((s) => s.deleteAccount);
  const isLoading = useAuthStore((s) => s.isLoading);
  const fullName = useProfileStore((s) => s.fullName);
  const email = useProfileStore((s) => s.email);
  const language = useProfileStore((s) => s.language);
  const updateLanguage = useProfileStore((s) => s.updateLanguage);
  const data = useHealthStore((s) => s.data);
  const reset = useHealthStore((s) => s.reset);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const name = fullName || user?.fullName || "Patient";
  const recordCount = data.symptoms.length + data.medications.length + data.questions.length + data.appointments.length + data.summaries.length;

  function confirmClear() {
    haptics.warn();
    Alert.alert(
      "Clear everything on this phone?",
      "All symptoms, medicines, questions, visits, summaries and coach chats will be deleted. Your account stays.",
      [
        { text: "Keep", style: "cancel" },
        {
          text: "Clear",
          style: "destructive",
          onPress: async () => {
            await reset();
            haptics.success();
          }
        }
      ]
    );
  }

  async function confirmLogout() {
    await logout();
    router.replace("/auth");
  }

  function closeDelete() {
    setDeleteOpen(false);
    setPassword("");
    setPasswordError("");
  }

  async function submitDelete() {
    if (!password) {
      setPasswordError("Enter your password to confirm.");
      return;
    }
    try {
      await deleteAccount(password);
      closeDelete();
      router.replace("/auth");
    } catch (error) {
      haptics.warn();
      setPasswordError(friendlyAuthError(error));
    }
  }

  return (
    <Page tabBarSpace>
      <View style={styles.profile}>
        <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
          <Text variant="headline" tone="inverse">
            {initials(name)}
          </Text>
        </View>
        <Text variant="headline" accessibilityRole="header">
          {name}
        </Text>
        <Text variant="body" tone="muted">
          {email || user?.email}
        </Text>
        <View style={[styles.badge, { backgroundColor: colors.secondarySoft }]}>
          <ShieldCheck size={15} color={colors.secondary} />
          <Text variant="caption" tone="success">
            {recordCount} {recordCount === 1 ? "record" : "records"} encrypted on this phone
          </Text>
        </View>
      </View>

      <Group title="Preferences">
        <Row icon={<Moon size={20} color={colors.primary} />} title="Dark mode" detail={isDark ? "On" : "Off"}>
          <Switch
            value={isDark}
            onValueChange={() => {
              haptics.tap();
              toggleMode();
            }}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor={colors.white}
            accessibilityLabel="Dark mode"
          />
        </Row>
        <View style={[styles.rowStack, { borderTopColor: colors.border }]}>
          <View style={styles.rowHead}>
            <View style={[styles.rowIcon, { backgroundColor: colors.primaryLight }]}>
              <Languages size={20} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text variant="subtitle" style={{ fontWeight: "500" }}>
                Coach language
              </Text>
              <Text variant="small" tone="muted">
                The coach replies in this language when it can.
              </Text>
            </View>
          </View>
          <View style={styles.pills}>
            {LANGUAGES.map((lang) => (
              <Pill
                key={lang}
                label={languageLabels[lang]}
                selected={language === lang}
                onPress={() => user && void updateLanguage(user.uid, lang).catch(() => undefined)}
              />
            ))}
          </View>
        </View>
      </Group>

      <Group title="Privacy">
        <Row icon={<FileText size={20} color={colors.primary} />} title="Privacy policy" onPress={() => router.push("/privacy-policy")} />
        <Row icon={<Trash2 size={20} color={colors.alertRed} />} title="Clear data on this phone" detail="Keeps your account" onPress={confirmClear} danger />
      </Group>

      <Group title="Account">
        <Row icon={<LogOut size={20} color={colors.primary} />} title="Log out" onPress={() => void confirmLogout()} />
        <Row icon={<UserX size={20} color={colors.alertRed} />} title="Delete account" detail="Permanently removes everything" onPress={() => setDeleteOpen(true)} danger />
      </Group>

      <Text variant="caption" tone="faint" style={styles.footer}>
        PatientPrep SL {APP_VERSION}
        {SUPPORT_EMAIL ? `\nHelp: ${SUPPORT_EMAIL}` : ""}
      </Text>

      <Modal visible={deleteOpen} transparent animationType="fade" onRequestClose={closeDelete}>
        <View style={[styles.overlay, { backgroundColor: colors.overlay }]}>
          <View style={[styles.dialog, { backgroundColor: colors.background }]}>
            <View style={[styles.rowIcon, { backgroundColor: colors.errorSoft, width: 52, height: 52, borderRadius: 26 }]}>
              <UserX size={26} color={colors.alertRed} />
            </View>
            <Text variant="title">Delete your account?</Text>
            <Text variant="body" tone="muted">
              This removes your login, your profile and every record and coach chat on this phone. It can't be undone.
            </Text>
            <Field
              label="Password"
              value={password}
              onChangeText={(v) => {
                setPassword(v);
                setPasswordError("");
              }}
              secureTextEntry
              placeholder="Enter your password"
              error={passwordError}
              autoFocus
            />
            <Button title="Delete account" variant="danger" loading={isLoading} onPress={() => void submitDelete()} />
            <Button title="Keep my account" variant="ghost" onPress={closeDelete} />
          </View>
        </View>
      </Modal>
    </Page>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  const { colors } = useAppTheme();
  return (
    <View style={{ gap: spacing.sm }}>
      <Text variant="label" tone="muted" style={{ marginLeft: spacing.xs }}>
        {title}
      </Text>
      <View style={[styles.group, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={{ marginTop: -1 }}>{children}</View>
      </View>
    </View>
  );
}

function Row({
  icon,
  title,
  detail,
  onPress,
  danger = false,
  children
}: {
  icon: React.ReactNode;
  title: string;
  detail?: string;
  onPress?: () => void;
  danger?: boolean;
  children?: React.ReactNode;
}) {
  const { colors } = useAppTheme();
  return (
    <Pressable
      onPress={
        onPress
          ? () => {
              haptics.tap();
              onPress();
            }
          : undefined
      }
      disabled={!onPress}
      accessibilityRole={onPress ? "button" : undefined}
      style={({ pressed }) => [styles.row, { borderTopWidth: 1, borderTopColor: colors.border }, pressed && onPress ? { backgroundColor: colors.surfaceSoft } : null]}
    >
      <View style={[styles.rowIcon, { backgroundColor: danger ? colors.errorSoft : colors.primaryLight }]}>{icon}</View>
      <View style={{ flex: 1 }}>
        <Text variant="subtitle" style={{ fontWeight: "500", color: danger ? colors.alertRed : colors.textMain }}>
          {title}
        </Text>
        {detail ? (
          <Text variant="small" tone="muted">
            {detail}
          </Text>
        ) : null}
      </View>
      {children ?? (onPress ? <ChevronRight size={20} color={colors.textFaint} /> : null)}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  profile: {
    alignItems: "center",
    gap: 4,
    paddingTop: spacing.xl,
    paddingBottom: spacing.sm
  },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.sm
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: spacing.radiusFull,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginTop: spacing.sm
  },
  group: {
    borderWidth: 1,
    borderRadius: spacing.radiusLg,
    overflow: "hidden"
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    minHeight: 68
  },
  rowStack: {
    borderTopWidth: 1,
    padding: spacing.md,
    gap: spacing.md
  },
  rowHead: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md
  },
  rowIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center"
  },
  pills: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  },
  footer: {
    textAlign: "center",
    marginTop: spacing.md
  },
  overlay: {
    flex: 1,
    justifyContent: "center",
    padding: spacing.lg
  },
  dialog: {
    borderRadius: spacing.radiusXl,
    padding: spacing.lg,
    gap: spacing.md
  }
});
