import type { HealthData } from "./health";

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export const COACH_MODES = [
  "general_chat",
  "symptom_questions",
  "medication_prep",
  "appointment_summary",
  "follow_up_questions",
  "urgent_warning_check"
] as const;

export type CoachMode = (typeof COACH_MODES)[number];

export type CoachHealthSummary = {
  symptoms?: Array<{ symptom?: string; intensity?: number; duration?: string; notes?: string }>;
  medications?: Array<{ name?: string; dosage?: string; frequency?: string; instructions?: string }>;
  questions?: Array<{ text?: string; category?: string; asked?: boolean }>;
  appointments?: Array<{ doctorName?: string; specialty?: string; location?: string; dateTime?: string }>;
};

/** Request body accepted by both the Firebase callable and the Worker. */
export type CoachRequest = {
  messages: ChatMessage[];
  symptomCategory?: string;
  medicationCount?: number;
  language?: string;
  mode?: CoachMode;
  healthSummary?: CoachHealthSummary;
};

export type CoachResponse = {
  content: string;
};

/** Groq model. llama-3.1-8b-instant was retired; gpt-oss-120b handles Sinhala/Tamil well. */
export const COACH_MODEL = "openai/gpt-oss-120b";
/** gpt-oss is a reasoning model: keep effort low for chat-speed replies. */
export const COACH_REASONING_EFFORT = "low";
export const COACH_MAX_TOKENS = 900;
export const COACH_TEMPERATURE = 0.3;
export const MAX_COACH_MESSAGES = 12;
const MAX_MESSAGE_CHARS = 4000;

export const DEFAULT_COACH_PROMPT =
  "Help me prepare safe questions for my next doctor appointment.";

export const modeInstructions: Record<CoachMode, string> = {
  general_chat:
    "Help the user prepare for a doctor visit by organizing their concerns into clear, safe next questions.",
  symptom_questions:
    "Generate symptom-focused questions for the user's doctor. Include timing, intensity, triggers, pattern changes, and what information the user should bring. Do not suggest diagnoses.",
  medication_prep:
    "Help the user prepare medication discussion points. Focus on current medicines, dosage clarity, missed doses, side effects to mention, allergies, interactions to ask the doctor about, and never recommend medication changes.",
  appointment_summary:
    "Create a concise appointment preparation summary with sections for main concern, symptom timeline, medications, existing questions, and practical next discussion points.",
  follow_up_questions:
    "Suggest follow-up questions the user can ask after the appointment about next steps, warning signs, tests, results, medications, and when to return.",
  urgent_warning_check:
    "Screen the user's notes for possible urgent-care warning signs. Do not diagnose. If severe or sudden symptoms are described, advise urgent medical care or local emergency services immediately."
};

export function cleanMode(mode: unknown): CoachMode {
  return typeof mode === "string" && (COACH_MODES as readonly string[]).includes(mode)
    ? (mode as CoachMode)
    : "general_chat";
}

/** Keeps valid user/assistant turns, starting at the first user turn, capped in count and length. */
export function cleanMessages(messages: unknown): ChatMessage[] {
  if (!Array.isArray(messages)) return [];

  const cleaned = messages
    .filter(
      (message): message is ChatMessage =>
        !!message &&
        typeof message === "object" &&
        (message.role === "user" || message.role === "assistant") &&
        typeof message.content === "string" &&
        message.content.trim().length > 0
    )
    .map((message) => ({
      role: message.role,
      content: message.content.trim().slice(0, MAX_MESSAGE_CHARS)
    }));

  const firstUser = cleaned.findIndex((message) => message.role === "user");
  if (firstUser === -1) return [];

  return cleaned.slice(firstUser).slice(-MAX_COACH_MESSAGES);
}

export function safeSummary(summary: unknown): CoachHealthSummary {
  if (!summary || typeof summary !== "object") return {};
  const value = summary as CoachHealthSummary;

  return {
    symptoms: Array.isArray(value.symptoms) ? value.symptoms.slice(0, 5) : [],
    medications: Array.isArray(value.medications) ? value.medications.slice(0, 8) : [],
    questions: Array.isArray(value.questions) ? value.questions.slice(0, 8) : [],
    appointments: Array.isArray(value.appointments) ? value.appointments.slice(0, 3) : []
  };
}

/** Builds the compact summary the app sends to the coach from local health data. */
export function buildHealthSummary(data: HealthData): CoachHealthSummary {
  return {
    symptoms: data.symptoms.slice(0, 5).map(({ symptom, intensity, duration, notes }) => ({
      symptom,
      intensity,
      duration,
      notes
    })),
    medications: data.medications.slice(0, 8).map(({ name, dosage, frequency, instructions }) => ({
      name,
      dosage,
      frequency,
      instructions
    })),
    questions: data.questions.slice(0, 8).map(({ text, category, asked }) => ({ text, category, asked })),
    appointments: data.appointments.slice(0, 3).map(({ doctorName, specialty, location, dateTime }) => ({
      doctorName,
      specialty,
      location,
      dateTime
    }))
  };
}

export type NormalizedCoachRequest = {
  mode: CoachMode;
  messages: ChatMessage[];
  symptomCategory: string;
  medicationCount: number;
  language: string;
  healthSummary: CoachHealthSummary;
};

/** Validates an untrusted request body into a safe, bounded shape. */
export function normalizeCoachRequest(body: unknown): NormalizedCoachRequest {
  const data = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  const messages = cleanMessages(data.messages);

  return {
    mode: cleanMode(data.mode),
    messages: messages.length > 0 ? messages : [{ role: "user", content: DEFAULT_COACH_PROMPT }],
    symptomCategory:
      typeof data.symptomCategory === "string" ? data.symptomCategory.slice(0, 120) : "general",
    medicationCount: typeof data.medicationCount === "number" ? data.medicationCount : 0,
    language: typeof data.language === "string" ? data.language.slice(0, 40) : "English",
    healthSummary: safeSummary(data.healthSummary)
  };
}

export function buildSystemPrompt(params: Omit<NormalizedCoachRequest, "messages">) {
  return [
    "You are PatientPrep SL, a safe consultation-preparation chatbot.",
    "You help users prepare for doctor visits by organizing symptoms, medications, questions, appointment summaries, and follow-up topics.",
    "You must not diagnose, prescribe, interpret lab results, recommend medication changes, or replace a doctor.",
    "If the user describes severe, sudden, worsening, or dangerous symptoms, advise urgent medical care or local emergency services (Sri Lanka: 1990 Suwa Seriya ambulance, or 119 police emergency).",
    "Keep replies practical, short, easy to understand, and in the user's preferred language when possible.",
    `Current task: ${modeInstructions[params.mode]}`,
    `User context: latest symptom category is "${params.symptomCategory}", medication count is ${params.medicationCount}, preferred language is "${params.language}".`,
    `Local preparation summary: ${JSON.stringify(params.healthSummary)}`
  ].join("\n");
}
