import React, { useRef, useState } from "react";
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { CheckSquare, Eye, EyeOff, LockKeyhole, Mail, Square, UserRound } from "lucide-react-native";
import { friendlyAuthError } from "../src/lib/authErrors";
import { useAuthStore } from "../src/stores/authStore";
import { useHealthStore } from "../src/stores/healthStore";
import { spacing } from "../src/theme/spacing";
import { elevation } from "../src/theme/shadows";
import { useAppTheme } from "../src/theme/themeStore";
import { Button, Field, Segmented, Text, haptics } from "../src/ui";

type Mode = "login" | "register";
type Errors = Partial<Record<"name" | "email" | "password" | "consent", string>>;

const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;

export default function AuthScreen() {
  const { colors } = useAppTheme();
  const login = useAuthStore((s) => s.login);
  const register = useAuthStore((s) => s.register);
  const resetPassword = useAuthStore((s) => s.resetPassword);
  const isLoading = useAuthStore((s) => s.isLoading);
  const loadHealth = useHealthStore((s) => s.load);

  const [mode, setMode] = useState<Mode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const emailRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);

  const isRegister = mode === "register";

  function validate(): Errors {
    const next: Errors = {};
    if (isRegister && !name.trim()) next.name = "Enter your name so your doctor summary is labelled.";
    if (!EMAIL_PATTERN.test(email.trim())) next.email = "Enter a valid email address.";
    if (password.length < 6) next.password = "Use at least 6 characters.";
    if (isRegister && !accepted) next.consent = "Tick the box to continue.";
    return next;
  }

  async function submit() {
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) {
      haptics.warn();
      return;
    }

    try {
      const user = isRegister
        ? await register(name.trim(), email.trim(), password)
        : await login(email.trim(), password);
      await loadHealth(user.uid);
      haptics.success();
      router.replace("/today");
    } catch (error) {
      haptics.warn();
      Alert.alert(isRegister ? "Couldn't create account" : "Couldn't log in", friendlyAuthError(error));
    }
  }

  async function forgotPassword() {
    const target = email.trim();
    if (!EMAIL_PATTERN.test(target)) {
      setErrors({ email: "Enter your account email first, then tap Forgot password." });
      emailRef.current?.focus();
      return;
    }
    try {
      await resetPassword(target);
    } catch (error: any) {
      if (error?.code === "auth/invalid-email" || error?.code === "auth/network-request-failed") {
        Alert.alert("Couldn't send email", friendlyAuthError(error));
        return;
      }
    }
    Alert.alert("Check your inbox", `If an account exists for ${target}, we've sent a link to reset your password.`);
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={["#3E8FD6", "#1A73C8", "#0F4F8F"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.hero}
      />
      <SafeAreaView style={styles.root} edges={["top", "left", "right"]}>
        <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === "ios" ? "padding" : "height"}>
          <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <View style={styles.brand}>
              <Image source={require("../assets/icon.png")} style={styles.logo} />
              <Text variant="headline" tone="inverse">
                {isRegister ? "Start preparing for your visits" : "Welcome back"}
              </Text>
              <Text variant="body" style={{ color: "rgba(255,255,255,0.88)" }}>
                {isRegister
                  ? "Your account keeps your name and settings. Health notes never leave your phone."
                  : "Log in to pick up where you left off."}
              </Text>
            </View>

            <View style={[styles.panel, { backgroundColor: colors.surface }, elevation(3, colors.shadow)]}>
              <Segmented<Mode>
                value={mode}
                onChange={(next) => {
                  setMode(next);
                  setErrors({});
                }}
                options={[
                  { value: "login", label: "Log in" },
                  { value: "register", label: "Create account" }
                ]}
              />

              {isRegister ? (
                <Field
                  label="Your name"
                  value={name}
                  onChangeText={setName}
                  placeholder="Kamal Perera"
                  autoComplete="name"
                  returnKeyType="next"
                  onSubmitEditing={() => emailRef.current?.focus()}
                  icon={<UserRound size={20} color={colors.textFaint} />}
                  error={errors.name}
                />
              ) : null}

              <Field
                ref={emailRef}
                label="Email"
                value={email}
                onChangeText={setEmail}
                placeholder="you@example.com"
                autoCapitalize="none"
                autoComplete="email"
                keyboardType="email-address"
                returnKeyType="next"
                onSubmitEditing={() => passwordRef.current?.focus()}
                icon={<Mail size={20} color={colors.textFaint} />}
                error={errors.email}
              />

              <View>
                <Field
                  ref={passwordRef}
                  label="Password"
                  value={password}
                  onChangeText={setPassword}
                  placeholder={isRegister ? "At least 6 characters" : "Your password"}
                  secureTextEntry={!showPassword}
                  autoComplete={isRegister ? "new-password" : "current-password"}
                  returnKeyType="go"
                  onSubmitEditing={() => void submit()}
                  icon={<LockKeyhole size={20} color={colors.textFaint} />}
                  error={errors.password}
                />
                <Pressable
                  onPress={() => setShowPassword((v) => !v)}
                  accessibilityRole="button"
                  accessibilityLabel={showPassword ? "Hide password" : "Show password"}
                  hitSlop={10}
                  style={styles.eye}
                >
                  {showPassword ? <EyeOff size={20} color={colors.textMuted} /> : <Eye size={20} color={colors.textMuted} />}
                </Pressable>
              </View>

              {isRegister ? (
                <Pressable
                  onPress={() => {
                    haptics.tap();
                    setAccepted((v) => !v);
                  }}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: accepted }}
                  style={styles.consent}
                >
                  {accepted ? <CheckSquare size={24} color={colors.primary} /> : <Square size={24} color={errors.consent ? colors.alertRed : colors.textMuted} />}
                  <Text variant="small" style={{ flex: 1 }}>
                    I've read the{" "}
                    <Text variant="small" tone="primary" style={{ fontWeight: "600" }} onPress={() => router.push("/privacy-policy")}>
                      privacy policy
                    </Text>{" "}
                    and understand PatientPrep doesn't give medical advice.
                  </Text>
                </Pressable>
              ) : (
                <Text variant="label" tone="primary" style={styles.forgot} onPress={() => void forgotPassword()} accessibilityRole="button" suppressHighlighting>
                  Forgot password?
                </Text>
              )}
              {errors.consent ? (
                <Text variant="small" tone="danger">
                  {errors.consent}
                </Text>
              ) : null}

              <Button title={isRegister ? "Create account" : "Log in"} onPress={() => void submit()} loading={isLoading} />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1
  },
  hero: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 360,
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36
  },
  scroll: {
    padding: spacing.screen,
    paddingBottom: spacing.xxl,
    gap: spacing.lg
  },
  brand: {
    gap: spacing.sm,
    paddingTop: spacing.md
  },
  logo: {
    width: 64,
    height: 64,
    borderRadius: 18,
    marginBottom: spacing.sm
  },
  panel: {
    borderRadius: spacing.radiusXl,
    padding: spacing.lg,
    gap: spacing.md
  },
  eye: {
    position: "absolute",
    right: 16,
    top: 44
  },
  consent: {
    flexDirection: "row",
    gap: spacing.sm,
    alignItems: "flex-start"
  },
  forgot: {
    alignSelf: "flex-end"
  }
});
