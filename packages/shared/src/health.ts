export type SymptomEntry = {
  id: string;
  symptom: string;
  intensity: number;
  duration: string;
  notes: string;
  createdAt: string;
  updatedAt?: string;
};

export type Medication = {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  instructions: string;
  createdAt: string;
  updatedAt?: string;
};

export type DoctorQuestion = {
  id: string;
  text: string;
  category: "priority" | "symptom" | "medication" | "general";
  asked: boolean;
  createdAt: string;
  updatedAt?: string;
};

export type Appointment = {
  id: string;
  doctorName: string;
  specialty: string;
  location: string;
  /** Human-readable date/time label shown in the app and summaries. */
  dateTime: string;
  /** ISO timestamp of the visit when a date was picked (enables countdowns). */
  startsAt?: string;
  createdAt: string;
  updatedAt?: string;
};

export type ConsultationSummary = {
  id: string;
  title: string;
  content: string;
  source: "local" | "ai";
  createdAt: string;
};

export type HealthData = {
  symptoms: SymptomEntry[];
  medications: Medication[];
  questions: DoctorQuestion[];
  appointments: Appointment[];
  summaries: ConsultationSummary[];
};

export type Language = "English" | "Sinhala" | "Tamil";

export const LANGUAGES: Language[] = ["English", "Sinhala", "Tamil"];

export const EMPTY_HEALTH_DATA: HealthData = {
  symptoms: [],
  medications: [],
  questions: [],
  appointments: [],
  summaries: []
};

export const MEDICAL_DISCLAIMER =
  "PatientPrep SL helps you prepare for a doctor visit. It does not diagnose, treat, prescribe, or replace medical advice. For urgent symptoms, contact emergency services or seek urgent medical care.";

export const LOCAL_PRIVACY_TEXT =
  "Your health preparation data is stored locally on this device and is not uploaded to Firebase.";
