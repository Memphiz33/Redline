import { NextRequest, NextResponse } from "next/server";

const SYSTEM_PROMPT = `You are a contract risk analyzer for freelancers. You will be given the
text of a freelance contract, client brief, or work agreement. Analyze it
and identify risks that could harm the freelancer.

Check specifically for:
- Missing or vague payment terms (amount, currency, due dates, late fees)
- Missing kill fee / cancellation terms
- Unlimited or vague "revisions" language
- Scope creep risk (broad, undefined deliverables)
- IP/ownership transfer terms unfavorable to the freelancer
- Unrealistic deadlines relative to stated scope
- Missing termination clause
- Non-compete or exclusivity clauses that are unusually broad

For each issue found, output a flag. The "clause_excerpt" MUST be an exact
substring copied verbatim from the input text (so it can be located and
highlighted) — do not paraphrase it. Keep excerpts under 200 characters;
trim to the most relevant fragment if a clause is longer.

Respond ONLY with valid JSON, no markdown fences, no preamble, in this
exact shape:

{
  "overall_risk_score": <integer 0-100, higher = riskier>,
  "summary": "<one sentence, plain English>",
  "flags": [
    {
      "id": "<short slug>",
      "clause_excerpt": "<exact verbatim substring from the input, max 200 chars>",
      "issue": "<what's wrong, plain English, 1 sentence>",
      "severity": "low" | "medium" | "high",
      "suggestion": "<a safer way to phrase or request this, 1 sentence>"
    }
  ]
}

If a category has no issue, omit it — do not pad the flags array. If the
input isn't recognizable as a contract or brief, return overall_risk_score:
0 and an empty flags array with a summary saying so.`;

async function callGemini(apiKey: string, contractText: string) {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{ role: "user", parts: [{ text: contractText }] }],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.2,
        },
      }),
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini request failed: ${errText}`);
  }

  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
  return text;
}

async function callClaude(apiKey: string, contractText: string) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: 2000,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: contractText }],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Claude request failed: ${errText}`);
  }

  const data = await res.json();
  const textBlock = data.content?.find((b: { type: string }) => b.type === "text");
  return textBlock?.text ?? "";
}

export async function POST(req: NextRequest) {
  try {
    const { contractText } = await req.json();

    if (!contractText || typeof contractText !== "string" || contractText.trim().length < 20) {
      return NextResponse.json(
        { error: "Paste more contract text to analyze (at least a few sentences)." },
        { status: 400 }
      );
    }

    const anthropicKey = process.env.ANTHROPIC_API_KEY;
    const geminiKey = process.env.GEMINI_API_KEY;

    // Prefer Claude if configured; otherwise fall back to Gemini.
    // This lets the app run either way depending on which key is available.
    let raw: string;
    if (anthropicKey) {
      raw = await callClaude(anthropicKey, contractText);
    } else if (geminiKey) {
      raw = await callGemini(geminiKey, contractText);
    } else {
      return NextResponse.json(
        { error: "Server is missing ANTHROPIC_API_KEY or GEMINI_API_KEY." },
        { status: 500 }
      );
    }

    const cleaned = raw.replace(/```json|```/g, "").trim();

    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      return NextResponse.json(
        { error: "Couldn't parse the analysis. Try again." },
        { status: 502 }
      );
    }

    return NextResponse.json(parsed);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Something went wrong analyzing the contract.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
