import { httpsCallable } from "firebase/functions";
import {
  ChatMessage,
  CoachHealthSummary,
  CoachMode,
  CoachRequest,
  CoachResponse,
  cleanMessages
} from "@patientprep/shared";
import { auth, functions } from "./firebase";

export type { ChatMessage, CoachHealthSummary, CoachMode };

type ChatContext = Omit<CoachRequest, "messages">;

const WORKER_URL =
  process.env.EXPO_PUBLIC_COACH_WORKER_URL ||
  "https://patientprep-ai-coach.patientprepsl-ai-coach.workers.dev";

const REQUEST_TIMEOUT_MS = 30_000;

function buildRequest(messages: ChatMessage[], context: ChatContext): CoachRequest {
  return {
    messages: cleanMessages(messages),
    symptomCategory: context.symptomCategory ?? "general",
    medicationCount: context.medicationCount ?? 0,
    language: context.language ?? "English",
    mode: context.mode ?? "general_chat",
    healthSummary: context.healthSummary
  };
}

async function chatWithWorker(body: CoachRequest): Promise<CoachResponse> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const idToken = await auth.currentUser?.getIdToken().catch(() => undefined);
    const response = await fetch(WORKER_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(idToken ? { Authorization: `Bearer ${idToken}` } : {})
      },
      body: JSON.stringify(body),
      signal: controller.signal
    });

    if (!response.ok) {
      throw new Error(`AI Coach error: ${response.status}`);
    }

    return (await response.json()) as CoachResponse;
  } finally {
    clearTimeout(timer);
  }
}

/** Firebase callable first (authenticated, secret stays server-side); Cloudflare Worker as fallback. */
export async function chatWithCoach(messages: ChatMessage[], context: ChatContext) {
  const body = buildRequest(messages, context);

  try {
    const coachChat = httpsCallable<CoachRequest, CoachResponse>(functions, "coachChat", {
      timeout: REQUEST_TIMEOUT_MS
    });
    const result = await coachChat(body);
    return result.data;
  } catch {
    return chatWithWorker(body);
  }
}

export async function getCoachSuggestions(request: ChatContext & { mode: CoachMode }) {
  return chatWithCoach(
    [
      {
        role: "user",
        content: "Suggest safe, concise questions I can ask my doctor for this appointment preparation task."
      }
    ],
    request
  );
}
