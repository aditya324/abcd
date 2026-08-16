import { NextResponse } from "next/server";
import {
  ASSISTANT_SYSTEM_PROMPT,
  localAssistantReply,
  refineSpeech,
} from "@/core";
import type { DictionaryEntry, Snippet, WritingStyle } from "@/lib/storage";

export const runtime = "nodejs";

type ChatTurn = { role: "user" | "assistant"; content: string };

type AssistantRequest = {
  message: string;
  history?: ChatTurn[];
  style?: WritingStyle;
  dictionary?: DictionaryEntry[];
  snippets?: Snippet[];
  whisperMode?: boolean;
};

export async function POST(req: Request) {
  let body: AssistantRequest;
  try {
    body = (await req.json()) as AssistantRequest;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const message = (body.message || "").trim();
  if (!message) {
    return NextResponse.json({ error: "Message required" }, { status: 400 });
  }

  const refined = refineSpeech(message, {
    style: body.style ?? "casual",
    dictionary: body.dictionary,
    snippets: body.snippets,
    whisperMode: body.whisperMode,
    removeFillers: true,
    autoPunctuation: true,
    numberedLists: true,
    backtrack: true,
  });

  const apiKey = process.env.OPENAI_API_KEY;
  const baseUrl = process.env.OPENAI_BASE_URL || "https://api.openai.com/v1";
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

  if (!apiKey) {
    const local = localAssistantReply(message, refined.text);
    return NextResponse.json({
      reply: local.reply,
      intent: local.intent,
      polished: refined.text,
      tags: refined.tags,
      provider: "local",
    });
  }

  try {
    const history = (body.history ?? []).slice(-12);
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        temperature: 0.4,
        messages: [
          { role: "system", content: ASSISTANT_SYSTEM_PROMPT },
          ...history.map((turn) => ({
            role: turn.role,
            content: turn.content,
          })),
          {
            role: "user",
            content: `Raw speech:\n${message}\n\nCleaned speech:\n${refined.text}\n\nRespond as Flow.`,
          },
        ],
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      const local = localAssistantReply(message, refined.text);
      return NextResponse.json({
        reply: local.reply,
        intent: local.intent,
        polished: refined.text,
        tags: refined.tags,
        provider: "local-fallback",
        warning: `AI provider error: ${response.status} ${errText.slice(0, 180)}`,
      });
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const reply =
      data.choices?.[0]?.message?.content?.trim() ||
      localAssistantReply(message, refined.text).reply;

    return NextResponse.json({
      reply,
      polished: refined.text,
      tags: refined.tags,
      provider: "openai",
      model,
    });
  } catch (error) {
    const local = localAssistantReply(message, refined.text);
    return NextResponse.json({
      reply: local.reply,
      intent: local.intent,
      polished: refined.text,
      tags: refined.tags,
      provider: "local-fallback",
      warning: error instanceof Error ? error.message : "AI request failed",
    });
  }
}
