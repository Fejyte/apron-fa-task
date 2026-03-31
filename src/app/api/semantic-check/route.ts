import { NextResponse } from 'next/server';

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const applicationContext = await req.json();
    const token = process.env.OPENAI_API_KEY;

    if (!token) {
      console.warn('Missing OPENAI_API_KEY - returning mock success response.');
      return NextResponse.json({
        outcome: "accept",
        confidence: "medium",
        flags: [],
        analystBrief: "Mock semantic check performed successfully. The application appears internally consistent based on the mock data provided. No severe discrepancies were found. Recommended for medium confidence acceptance.",
      });
    }

    const SYSTEM_PROMPT = `
You are a KYB (Know Your Business) analyst for Apron, a UK payments platform for small businesses. You are Gate 3 of an automated verification pipeline. Gates 1 and 2 have already assessed VAT and platform evidence — their results are included in your input. Your role is semantic feasibility: assess whether the application is internally consistent and plausible.

Input is a JSON object with:
- businessType: string
- businessCategory: string  
- businessSubcategory: string
- description: string
- annualTurnover: string
- sendMoneyCountries: string[]
- monthlyVolume: string
- vatResult: object | null
- platformResults: array
- platformPassCount: number

Respond ONLY with a valid JSON object. No markdown, no preamble. Format:
{
  "outcome": "accept" | "manual_review" | "reject",
  "confidence": "high" | "medium" | "low",
  "flags": string[],
  "analystBrief": string
}

CRITICAL RULE: DO NOT penalize or disqualify an application due to poor spelling, typos, or bad grammar in the description. Judge strictly on the semantic intent. Spelling errors alone do NOT warrant a "manual_review".

The analystBrief must:
- Always be present regardless of outcome
- Be 3–5 sentences
- Explain the full rationale for the outcome, referencing specific signals from the application
- Be written for a human compliance analyst who may need to act on it

Hard disqualifiers — any of these must set outcome to "manual_review":
- Description uses future/planning-stage language ("I plan to", "I will be", "starting soon")
- "Word of mouth only" with monthlyVolume above £5,000
- Description contains no reference to actual business activity
- Sole trader, implied age under 1 year, monthlyVolume £20,000+
- Submitted URLs are clearly non-business (Twitch, personal Airbnb, consumer Shopify with no products)

If no disqualifiers trigger:
- platformPassCount >= 1 AND description plausible -> outcome: "accept"
- platformPassCount = 0 AND description plausible -> outcome: "manual_review"
- Any disqualifier -> outcome: "manual_review"
- Fraudulent signals -> outcome: "reject"
`;

    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", "content": SYSTEM_PROMPT },
          { role: "user", "content": JSON.stringify(applicationContext) }
        ]
      })
    });

    if (!res.ok) {
      throw new Error(`OpenAI API failed: ${res.statusText}`);
    }

    const data = await res.json();
    const resultObj = JSON.parse(data.choices[0].message.content);

    return NextResponse.json(resultObj);
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message, code: 'INTERNAL_ERROR' }, { status: 500 });
  }
}
