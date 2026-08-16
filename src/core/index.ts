/**
 * Shared, framework-agnostic core.
 * Keep this free of React/Next so it can move into a React Native / Expo app later.
 */

export { refineSpeech, type RefineResult, type RefineTag } from "../lib/refine";
export { spellNamesRight, NAME_VARIANTS } from "../lib/names";
export { FLOW_LANGUAGES, LANGUAGE_COUNT } from "../lib/languages";
export {
  APP_META,
  defaultDictionary,
  defaultSettings,
  defaultSnippets,
  type AppTarget,
  type DictionaryEntry,
  type FlowSettings,
  type Snippet,
  type WritingStyle,
} from "../lib/storage";

export type AssistantRole = "user" | "assistant" | "system";

export type AssistantMessage = {
  id: string;
  role: Exclude<AssistantRole, "system">;
  content: string;
  raw?: string;
  createdAt: number;
  tags?: string[];
  draft?: string | null;
  targetApp?: import("../lib/storage").AppTarget | null;
};

export type AssistantIntent =
  | "chat"
  | "write"
  | "polish"
  | "summarize"
  | "remind"
  | "translate"
  | "list"
  | "email"
  | "help";

export const ASSISTANT_SYSTEM_PROMPT = `You are Flow, a personal voice assistant.
You help the user write, edit, remember, and get things done by speaking.
Be concise, warm, and practical. Prefer short replies on mobile.
When asked to draft writing, return polished ready-to-send text.
When the user is clearly dictating content (email, message, notes), clean it up and present the final text.
Never invent private facts about the user. If unsure, ask one short clarifying question.`;

export function detectIntent(text: string): AssistantIntent {
  const t = text.toLowerCase();
  if (/\b(help|what can you do|capabilities)\b/.test(t)) return "help";
  if (/\b(remind|reminder|don't forget|dont forget)\b/.test(t)) return "remind";
  if (/\b(summarize|summary|tldr|sum up)\b/.test(t)) return "summarize";
  if (/\b(translate|in (spanish|french|hindi|german|chinese))\b/.test(t))
    return "translate";
  if (/\b(email|draft (an )?email|write (an )?email)\b/.test(t)) return "email";
  if (/\b(list|todo|to-do|checklist)\b/.test(t)) return "list";
  if (/\b(polish|clean up|fix|rewrite|make this)\b/.test(t)) return "polish";
  if (/\b(write|draft|compose|message|note)\b/.test(t)) return "write";
  return "chat";
}

/** Local fallback when no AI API key is configured. */
export function localAssistantReply(
  userText: string,
  polished: string,
): { reply: string; intent: AssistantIntent } {
  const intent = detectIntent(userText);

  switch (intent) {
    case "help":
      return {
        intent,
        reply:
          "I’m Flow — your voice assistant. Try:\n• “Draft an email to the team about the delay”\n• “Remind me to call Aditya tomorrow”\n• “Polish this: um we should ship Friday”\n• Or just talk and I’ll clean it up.\nDictate mode still writes into Notion, Gmail, Docs, WhatsApp, and Cursor.",
      };
    case "remind":
      return {
        intent,
        reply: `Got it — I’ll keep this reminder:\n“${polished}”\n(Stored on this device for now. Sync comes with the mobile app.)`,
      };
    case "email":
      return {
        intent,
        reply: `Here’s a clean draft:\n\n${polished}\n\nWant it more formal or shorter?`,
      };
    case "list":
      return {
        intent,
        reply: polished.includes("\n")
          ? `Here’s your list:\n${polished}`
          : `Here’s a cleaned version:\n${polished}`,
      };
    case "polish":
    case "write":
      return {
        intent,
        reply: `Polished:\n\n${polished}`,
      };
    case "summarize":
      return {
        intent,
        reply: `Quick take:\n${polished}`,
      };
    case "translate":
      return {
        intent,
        reply: `I can translate once AI is connected. For now, here’s your cleaned text:\n${polished}`,
      };
    default:
      return {
        intent,
        reply: polished
          ? `Got it. Here’s the cleaned version:\n\n${polished}`
          : "I’m listening — tell me what you need.",
      };
  }
}

export function createMessageId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
