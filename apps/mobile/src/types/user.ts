import type { Language } from "@patientprep/shared";

export type UserProfile = {
  uid: string;
  fullName: string;
  email: string;
  language: Language;
  privacyAcceptedAt?: string;
  createdAt: string;
};
