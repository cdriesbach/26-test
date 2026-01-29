import { NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(req: Request) {
  try {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "Missing OPENAI_API_KEY env var" },
        { status: 500 }
      );
    }

    const { text, action } = await req.json();

    if (typeof text !== "string" || text.trim().length === 0) {
      return NextResponse.json({ error: "Text is required" }, { status: 400 });
    }

    if (text.length > 3000) {
      return NextResponse.json({ error: "Text too long" }, { status: 400 });
    }

    const instruction =
      action === "summarize"
        ? "Summarize the text in 5 bullet points."
        : action === "rewrite"
        ? "Rewrite the text to be clearer and more concise."
        : "Extract key action items as bullet points.";

    const client = new OpenAI({ apiKey });

    const completion = await client.chat.completions.create({
      model: "gpt-4.1-mini",
      messages: [
        { role: "system", content: "You are a helpful writing assistant." },
        { role: "user", content: `${instruction}\n\nText:\n${text}` },
      ],
    });

    const result = completion.choices?.[0]?.message?.content ?? "";
    return NextResponse.json({ result });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message ?? String(err) },
      { status: 500 }
    );
  }
}