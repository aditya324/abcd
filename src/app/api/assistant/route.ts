import { NextResponse } from "next/server";
import {
  ASSISTANT_SYSTEM_PROMPT,
  detectIntent,
  localAssistantReply,
  refineSpeech,
} from "@/core";
import type { AppTarget, DictionaryEntry, Snippet, WritingStyle } from "@/lib/storage";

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

type StructuredAssistant = {
  message: string;
  draft: string | null;
  targetApp: AppTarget | null;
};

const APP_FROM_INTENT: Record<string, AppTarget | null> = {
  email: "gmail",
  write: "notion",
  polish: "docs",
  list: "notion",
  summarize: "docs",
  chat: null,
  remind: null,
  translate: null,
  help: null,
};

function inferTargetApp(userText: string, intent: string): AppTarget | null {
  const t = userText.toLowerCase();
  if (/\b(gmail|email|e-mail|mail)\b/.test(t)) return "gmail";
  if (/\b(whatsapp|message|text|chat|imessage|slack)\b/.test(t)) return "whatsapp";
  if (/\b(google docs|docs|document)\b/.test(t)) return "docs";
  if (/\b(notion|notes?|note)\b/.test(t)) return "notion";
  if (/\b(cursor|code|function|variable)\b/.test(t)) return "cursor";
  return APP_FROM_INTENT[intent] ?? null;
}

function extractDraftFromFreeText(text: string): string | null {
  const fenced = text.match(/```(?:\w+)?\n([\s\S]*?)```/);
  if (fenced?.[1]?.trim()) return fenced[1].trim();

  const markers = [
    /(?:here(?:'s| is) (?:a |the )?(?:draft|email|message|note)[:\s]*)([\s\S]+)/i,
    /(?:subject:[^\n]*\n)([\s\S]+)/i,
  ];
  for (const marker of markers) {
    const match = text.match(marker);
    if (match?.[1] && match[1].trim().length > 40) {
      return match[1]
        .replace(/\n*(?:want it more|let me know|shall i).*$/i, "")
        .trim();
    }
  }

  // Multi-paragraph assistant writing often IS the draft
  if (text.split("\n").length >= 3 && text.length > 80) {
    return text
      .replace(/^(sure[!., ]*|of course[!., ]*|here(?:'s| is)[^.!\n]*[.!:]\s*)/i, "")
      .trim();
  }
  return null;
}

function buildLocalStructured(
  message: string,
  refinedText: string,
): StructuredAssistant {
  const intent = detectIntent(message);
  const local = localAssistantReply(message, refinedText);
  const targetApp = inferTargetApp(message, intent);

  const writingIntents = new Set(["email", "write", "polish", "list", "summarize"]);
  if (writingIntents.has(intent) && targetApp) {
    return {
      message: `Done — here’s your draft for ${targetApp === "gmail" ? "Email" : targetApp === "whatsapp" ? "Message" : targetApp === "docs" ? "Doc" : "Notes"}. Tap a button below to save it.`,
      draft: refinedText,
      targetApp,
    };
  }

  return {
    message: local.reply,
    draft: null,
    targetApp: null,
  };
}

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
    const structured = buildLocalStructured(message, refined.text);
    return NextResponse.json({
      reply: structured.message,
      draft: structured.draft,
      targetApp: structured.targetApp,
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
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content: `${ASSISTANT_SYSTEM_PROMPT}

You MUST reply with JSON only:
{
  "message": "short reply to the user",
  "draft": "full ready-to-use text to insert into an app, or null",
  "targetApp": "gmail" | "notion" | "docs" | "whatsapp" | "cursor" | null
}

Rules:
- If user asks to write/draft an email or mail → targetApp=gmail and put the full email body in draft.
- Notion/notes → notion. Google Docs/document → docs. WhatsApp/message/text → whatsapp. Code → cursor.
- draft must be clean, sendable text with no commentary.
- message should briefly confirm the draft is ready when draft is set. Do not mention tabs.`,
          },
          ...history.map((turn) => ({
            role: turn.role,
            content: turn.content,
          })),
          {
            role: "user",
            content: `Raw speech:\n${message}\n\nCleaned speech:\n${refined.text}`,
          },
        ],
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      const structured = buildLocalStructured(message, refined.text);
      return NextResponse.json({
        reply: structured.message,
        draft: structured.draft,
        targetApp: structured.targetApp,
        polished: refined.text,
        tags: refined.tags,
        provider: "local-fallback",
        warning: `AI provider error: ${response.status} ${errText.slice(0, 180)}`,
      });
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = data.choices?.[0]?.message?.content?.trim() || "";

    let structured: StructuredAssistant | null = null;
    try {
      const parsed = JSON.parse(content) as Partial<StructuredAssistant>;
      structured = {
        message: parsed.message || "Done.",
        draft: parsed.draft ?? null,
        targetApp: (parsed.targetApp as AppTarget | null) ?? null,
      };
    } catch {
      const intent = detectIntent(message);
      structured = {
        message: content || localAssistantReply(message, refined.text).reply,
        draft: extractDraftFromFreeText(content),
        targetApp: inferTargetApp(message, intent),
      };
    }

    // If model forgot targetApp but user clearly wanted email, force gmail
    if (structured.draft && !structured.targetApp) {
      structured.targetApp = inferTargetApp(message, detectIntent(message));
    }
    if (!structured.draft && inferTargetApp(message, detectIntent(message))) {
      // Writing request but empty draft — use cleaned speech as draft body seed
      const intent = detectIntent(message);
      if (["email", "write", "polish", "list"].includes(intent)) {
        structured.draft = refined.text;
        structured.targetApp =
          structured.targetApp || inferTargetApp(message, intent);
        structured.message = `Here’s your draft. Tap Email, Notes, Message, or Doc below to save it.`;
      }
    }

    return NextResponse.json({
      reply: structured.message,
      draft: structured.draft,
      targetApp: structured.targetApp,
      polished: refined.text,
      tags: refined.tags,
      provider: "openai",
      model,
    });
  } catch (error) {
    const structured = buildLocalStructured(message, refined.text);
    return NextResponse.json({
      reply: structured.message,
      draft: structured.draft,
      targetApp: structured.targetApp,
      polished: refined.text,
      tags: refined.tags,
      provider: "local-fallback",
      warning: error instanceof Error ? error.message : "AI request failed",
    });
  }
}
