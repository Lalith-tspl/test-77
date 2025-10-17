import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs"; // ensure server runtime so env vars are available

const CEREBRAS_API_URL = "https://api.cerebras.ai/v1/chat/completions";

export async function POST(req: NextRequest) {
  try {
    const { message, history } = (await req.json()) as {
      message?: string;
      history?: Array<{ role: "user" | "assistant" | "system"; content: string }>;
    };

    if (!message || typeof message !== "string") {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    const apiKey = process.env.CEREBRAS_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "CEREBRAS_API_KEY is not configured on the server" },
        { status: 500 },
      );
    }

    const model = process.env.CEREBRAS_MODEL || "llama3.1-8b";

    // Construct chat messages
    const messages = [
      {
        role: "system" as const,
        content:
          "You are BioDocsAI, a concise medical research & documentation assistant. Be precise, neutral, and safe. Provide citations only if asked.",
      },
      ...((Array.isArray(history) ? history : []) as Array<{
        role: "user" | "assistant" | "system";
        content: string;
      }>),
      { role: "user" as const, content: message },
    ];

    const res = await fetch(CEREBRAS_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.2,
        max_tokens: 512,
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      console.error("Cerebras API error:", res.status, errText);
      return NextResponse.json(
        { error: "Cerebras API request failed" },
        { status: 502 },
      );
    }

    const data = (await res.json()) as any;
    const content =
      data?.choices?.[0]?.message?.content ??
      "I'm here to help with medical research and documentation. How can I assist you today?";

    return NextResponse.json({ response: content });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
