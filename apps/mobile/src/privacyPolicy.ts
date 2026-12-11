import { POLICY_LAST_UPDATED, SUPPORT_EMAIL } from "./config";

export type PolicySection = { heading: string; body: string };

// Keep in sync with docs/PRIVACY_POLICY.md (the hosted copy).
export const PRIVACY_POLICY: PolicySection[] = [
  {
    heading: "Summary",
    body:
      "PatientPrep SL helps you prepare for doctor visits. Your symptoms, medications, questions, appointments, summaries and AI Coach history are stored only on your device, encrypted by Android's secure storage. We do not sell data and we do not show ads."
  },
  {
    heading: "What we store in the cloud",
    body:
      "To run your account we use Google Firebase. Firebase Authentication stores your email address and an encrypted password. Cloud Firestore stores your name, email, preferred language, and the dates you created your account and accepted this policy. No health information is written to Firebase."
  },
  {
    heading: "What stays on your device",
    body:
      "Symptoms, medications, doctor questions, appointments, consultation summaries and AI Coach conversations are saved with Expo SecureStore (Android Keystore encryption). Android cloud backup is disabled for this app, so this data is not copied to Google Drive. Uninstalling the app or using Clear Local Data removes it."
  },
  {
    heading: "AI Coach",
    body:
      "When you message the AI Coach, your message, recent conversation turns and a short summary of your saved preparation notes are sent over an encrypted connection to our server (Firebase Cloud Functions, or a Cloudflare Worker as a backup) and on to Groq, Inc., which runs the language model. They are used only to generate the reply and are not stored by PatientPrep SL. Groq's own data handling is described in its privacy policy. Don't use the AI Coach if you don't want these details processed this way."
  },
  {
    heading: "Not medical advice",
    body:
      "PatientPrep SL does not diagnose, treat, prescribe, or replace a healthcare professional. AI responses can be wrong. In an emergency in Sri Lanka call 1990 (Suwa Seriya ambulance) or 119, or go to the nearest hospital."
  },
  {
    heading: "Your choices",
    body:
      "You can edit or delete any record, clear all local data from the Privacy Vault, and permanently delete your account from Profile → Delete Account. Deleting your account removes your Firebase login, your profile document and all data on this device."
  },
  {
    heading: "Children",
    body: "PatientPrep SL is intended for users aged 18 and over, or younger users with a parent or guardian."
  },
  {
    heading: "Changes and contact",
    body: `We will update this policy in the app when practices change. Last updated: ${POLICY_LAST_UPDATED}.${
      SUPPORT_EMAIL ? ` Questions or requests: ${SUPPORT_EMAIL}.` : ""
    }`
  }
];
