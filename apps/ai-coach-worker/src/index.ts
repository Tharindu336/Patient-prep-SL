import {
  COACH_MAX_TOKENS,
  COACH_MODEL,
  COACH_REASONING_EFFORT,
  COACH_TEMPERATURE,
  buildSystemPrompt,
  normalizeCoachRequest
} from "@patientprep/shared";

export interface Env {
  GROQ_API_KEY: string;
  /**
   * Optional. When set, every request must carry `Authorization: Bearer <Firebase ID token>`,
   * verified against Firebase Auth. Without it the worker is an open proxy to the Groq key.
   */
  FIREBASE_WEB_API_KEY?: string;
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization"
};

function jsonResponse(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders }
  });
}

async function isAuthorized(request: Request, env: Env) {
  if (!env.FIREBASE_WEB_API_KEY) return true;

  const header = request.headers.get("Authorization") ?? "";
  const idToken = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  if (!idToken) return false;

  const lookup = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${env.FIREBASE_WEB_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken })
    }
  );
  return lookup.ok;
}

async function runCoach(env: Env, body: unknown) {
  const req = normalizeCoachRequest(body);

  const groqResponse = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${env.GROQ_API_KEY}`
    },
    body: JSON.stringify({
      model: COACH_MODEL,
      temperature: COACH_TEMPERATURE,
      reasoning_effort: COACH_REASONING_EFFORT,
      max_completion_tokens: COACH_MAX_TOKENS,
      messages: [{ role: "system", content: buildSystemPrompt(req) }, ...req.messages]
    })
  });

  if (!groqResponse.ok) {
    throw new Error(`Groq API error: ${groqResponse.status} ${await groqResponse.text()}`);
  }

  const groqData: any = await groqResponse.json();
  return groqData?.choices?.[0]?.message?.content ?? "No AI coach response was returned.";
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    if (request.method !== "POST") {
      return jsonResponse({ error: "Method not allowed. Use POST." }, 405);
    }

    if (!(await isAuthorized(request, env))) {
      return jsonResponse({ error: "Login required." }, 401);
    }

    try {
      const content = await runCoach(env, await request.json());
      return jsonResponse({ content });
    } catch (error: any) {
      console.error("worker error", error?.message);
      return jsonResponse({ error: "AI coach is temporarily unavailable." }, 502);
    }
  }
} satisfies ExportedHandler<Env>;
