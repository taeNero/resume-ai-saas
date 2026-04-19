import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

const PROMPT = (resume: string, jobDesc: string) =>
  `You are an expert ATS resume optimizer. Rewrite the resume below so it precisely mirrors the keywords, required skills, and phrasing found in the job description. Preserve all factual information. Output only the rewritten resume — no explanations, no commentary, no markdown fences.

---JOB DESCRIPTION---
${jobDesc}

---RESUME---
${resume}`;

// ── PRIMARY: Flowise ──────────────────────────────────────────────────────────
async function generateViaFlowise(resume: string, jobDesc: string): Promise<string> {
  const flowiseUrl = process.env.NEXT_PUBLIC_FLOWISE_API_URL;
  if (!flowiseUrl) throw new Error("NEXT_PUBLIC_FLOWISE_API_URL is not configured.");

  const res = await fetch(flowiseUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question: PROMPT(resume, jobDesc) }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Flowise responded ${res.status}: ${body}`);
  }

  const data = await res.json();

  // Flowise returns { text } or { answer } depending on flow/version
  const result = data?.text ?? data?.answer ?? (typeof data === "string" ? data : null);
  if (!result) throw new Error(`Unexpected Flowise response shape: ${JSON.stringify(data)}`);

  return result;
}

// ── FALLBACK: Anthropic ───────────────────────────────────────────────────────
async function generateViaAnthropic(resume: string, jobDesc: string): Promise<string> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error("ANTHROPIC_API_KEY is not configured.");

  const client = new Anthropic({ apiKey });
  const message = await client.messages.create({
    model: "claude-opus-4-5",
    max_tokens: 4096,
    messages: [{ role: "user", content: PROMPT(resume, jobDesc) }],
  });

  const result = message.content[0].type === "text" ? message.content[0].text : null;
  if (!result) throw new Error("Anthropic returned an empty response.");

  return result;
}

// ── HANDLER ───────────────────────────────────────────────────────────────────
export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function POST(req: NextRequest) {
  try {
    const { resume, jobDesc } = await req.json();

    if (!resume?.trim() || !jobDesc?.trim()) {
      return NextResponse.json(
        { error: "Both resume and jobDesc are required." },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    let result: string;
    let provider: string;

    // Try Flowise first
    try {
      result = await generateViaFlowise(resume, jobDesc);
      provider = "flowise";
    } catch (flowiseErr) {
      console.warn("[/api/generate] Flowise failed, falling back to Anthropic.", flowiseErr);

      // Fallback to Anthropic
      try {
        result = await generateViaAnthropic(resume, jobDesc);
        provider = "anthropic-fallback";
      } catch (anthropicErr) {
        console.error("[/api/generate] Anthropic fallback also failed.", anthropicErr);
        return NextResponse.json(
          { error: "Generation failed on all providers. Please try again later." },
          { status: 502, headers: CORS_HEADERS }
        );
      }
    }

    console.log(`[/api/generate] Success via ${provider}`);
    return NextResponse.json({ result }, { headers: CORS_HEADERS });

  } catch (err) {
    console.error("[/api/generate] Unexpected error:", err);
    return NextResponse.json(
      { error: "An unexpected error occurred. Please try again." },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}
