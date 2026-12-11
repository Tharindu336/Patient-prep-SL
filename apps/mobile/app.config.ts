import type { ExpoConfig } from "expo/config";

/**
 * Values that change per environment come from EXPO_PUBLIC_* / EAS env vars
 * (see .env.example). Bump `version` for every store release; EAS auto-increments
 * the Android versionCode remotely (eas.json -> appVersionSource: "remote").
 */
const BRAND_BLUE = "#316F9E";

const config: ExpoConfig = {
  name: "PatientPrep SL",
  slug: "patientprepsl",
  owner: process.env.EXPO_OWNER || "patientprep-sl",
  scheme: "patientprepsl",
  version: "1.1.1",
  orientation: "portrait",
  userInterfaceStyle: "light",
  icon: "./assets/icon.png",
  android: {
    package: "com.patientprepsl.app",
    adaptiveIcon: {
      foregroundImage: "./assets/adaptive-icon.png",
      backgroundColor: BRAND_BLUE
    },
    edgeToEdgeEnabled: true,
    // Health data stays on-device; Android auto-backup would copy app storage to Google Drive.
    allowBackup: false,
    blockedPermissions: [
      "android.permission.RECORD_AUDIO",
      "android.permission.SYSTEM_ALERT_WINDOW",
      "android.permission.READ_EXTERNAL_STORAGE",
      "android.permission.WRITE_EXTERNAL_STORAGE"
    ]
  },
  web: {
    favicon: "./assets/favicon.png"
  },
  plugins: [
    "expo-router",
    "expo-secure-store",
    [
      "expo-splash-screen",
      {
        image: "./assets/splash-icon.png",
        imageWidth: 220,
        resizeMode: "contain",
        backgroundColor: BRAND_BLUE
      }
    ]
  ],
  experiments: {
    typedRoutes: false
  },
  extra: {
    eas: {
      projectId: process.env.EAS_PROJECT_ID || "e599d75b-7c3d-467f-9dd8-6f7c610d335e"
    },
    privacyPolicyUrl: process.env.EXPO_PUBLIC_PRIVACY_POLICY_URL || ""
  }
};

export default config;
