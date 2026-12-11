import Constants from "expo-constants";

export const APP_VERSION = Constants.expoConfig?.version ?? "1.0.0";

/** Contact address shown in the privacy policy and profile. Set EXPO_PUBLIC_SUPPORT_EMAIL. */
export const SUPPORT_EMAIL = process.env.EXPO_PUBLIC_SUPPORT_EMAIL || "jehamax335@gmail.com";

/** Hosted copy of the privacy policy (Google Play needs a public URL). */
export const PRIVACY_POLICY_URL =
  (Constants.expoConfig?.extra?.privacyPolicyUrl as string | undefined) || "";

export const POLICY_LAST_UPDATED = "11 December 2026";

export const EMERGENCY_NUMBERS = [
  { label: "Suwa Seriya ambulance", number: "1990" },
  { label: "Police emergency", number: "119" }
];
