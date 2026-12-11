import { ChatPromptTemplate } from "@langchain/core/prompts";
import { ChatGroq } from "@langchain/groq";
import { onCall, HttpsError } from "firebase-functions/v2/https";
import { defineSecret } from "firebase-functions/params";
import {
  COACH_MAX_TOKENS,
  COACH_MODEL,
  COACH_TEMPERATURE,
  NormalizedCoachRequest,
  buildSystemPrompt,
  normalizeCoachRequest
} from "@patientprep/shared";

const GROQ_API_KEY = defineSecret("GROQ_API_KEY");

function stringifyContent(content: unknown) {
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content
      .map((item) => {
        if (typeof item === "string") return item;
        if (item && typeof item === "object" && "text" in item) {
          return String((item as { text: unknown }).text);
        }
        return "";
      })
      .filter(Boolean)
      .join("\n");
  }
  return "";
}

async function runLangChainCoach(params: NormalizedCoachRequest) {
  const model = new ChatGroq({
    apiKey: GROQ_API_KEY.value(),
    model: COACH_MODEL,
    temperature: COACH_TEMPERATURE,
    maxTokens: COACH_MAX_TOKENS
  });

  const prompt = ChatPromptTemplate.fromMessages([
    ["system", "{systemPrompt}"],
    // Message text goes in as placeholders' values, never as template source,
    // so braces typed by the user can't break the prompt template.
    ...params.messages.map(
      (_, index) =>
        [params.messages[index].role === "assistant" ? "assistant" : "human", `{m${index}}`] as [
          "assistant" | "human",
          string
        ]
    )
  ]);

  const values: Record<string, string> = { systemPrompt: buildSystemPrompt(params) };
  params.messages.forEach((message, index) => {
    values[`m${index}`] = message.content;
  });

  const response = await prompt.pipe(model).invoke(values);
  return stringifyContent(response.content) || "No AI coach response was returned.";
}

const functionOptions = {
  region: "asia-south1",
  secrets: [GROQ_API_KEY]
};

export const coachChat = onCall(functionOptions, async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Login required.");
  }

  try {
    const content = await runLangChainCoach(normalizeCoachRequest(request.data));
    return { content };
  } catch (error) {
    console.error("coachChat failed", error);
    throw new HttpsError("unavailable", "AI coach is temporarily unavailable.");
  }
});
