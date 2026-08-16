"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  createMessageId,
  type AssistantMessage,
} from "@/core";
import type { AppTarget, DictionaryEntry, Snippet, WritingStyle } from "@/lib/storage";
import { APP_META } from "@/lib/storage";
import { useFlow } from "./FlowProvider";
import { useNavigation } from "./NavigationProvider";

const CHAT_KEY = "flow-assistant-chat-v1";

type SendOptions = {
  style?: WritingStyle;
  dictionary?: DictionaryEntry[];
  snippets?: Snippet[];
  whisperMode?: boolean;
};

type AssistantContextValue = {
  messages: AssistantMessage[];
  busy: boolean;
  provider: string | null;
  lastError: string | null;
  sendText: (text: string, raw?: string, options?: SendOptions) => Promise<void>;
  clearChat: () => void;
  insertDraftIntoApp: (draft: string, app: AppTarget) => void;
};

const AssistantContext = createContext<AssistantContextValue | null>(null);

function welcomeMessages(): AssistantMessage[] {
  return [
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hi — I’m Flow.\nAsk me to write an email, Notion note, WhatsApp message, or Google Doc — I’ll put the draft into that app’s field automatically.\nYou can also open Dictate and speak straight into any app.",
      createdAt: 0,
    },
  ];
}

function loadMessages(): AssistantMessage[] {
  if (typeof window === "undefined") return welcomeMessages();
  try {
    const raw = localStorage.getItem(CHAT_KEY);
    if (!raw) return welcomeMessages();
    const parsed = JSON.parse(raw) as AssistantMessage[];
    return parsed.length ? parsed : welcomeMessages();
  } catch {
    return welcomeMessages();
  }
}

export function AssistantProvider({ children }: { children: ReactNode }) {
  const { writeToApp } = useFlow();
  const { setTab, setFlash } = useNavigation();
  const [messages, setMessages] = useState<AssistantMessage[]>(welcomeMessages);
  const [busy, setBusy] = useState(false);
  const [provider, setProvider] = useState<string | null>(null);
  const [lastError, setLastError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setMessages(loadMessages());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(CHAT_KEY, JSON.stringify(messages.slice(-80)));
  }, [messages, ready]);

  const insertDraftIntoApp = useCallback(
    (draft: string, app: AppTarget) => {
      writeToApp(app, draft, "replace");
      setTab("dictate");
      setFlash(`Draft inserted into ${APP_META[app].label}`);
      window.setTimeout(() => setFlash(null), 3500);
    },
    [writeToApp, setTab, setFlash],
  );

  const clearChat = useCallback(() => {
    setMessages(welcomeMessages());
    setLastError(null);
  }, []);

  const sendText = useCallback(
    async (text: string, raw?: string, options?: SendOptions) => {
      const trimmed = text.trim();
      if (!trimmed) return;

      const userMessage: AssistantMessage = {
        id: createMessageId(),
        role: "user",
        content: trimmed,
        raw,
        createdAt: Date.now(),
      };

      setMessages((prev) => [...prev, userMessage]);
      setBusy(true);
      setLastError(null);

      try {
        const history = [...messages, userMessage]
          .filter((m) => m.id !== "welcome")
          .slice(-12)
          .map((m) => ({ role: m.role, content: m.content }));

        const res = await fetch("/api/assistant", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: raw || trimmed,
            history,
            style: options?.style,
            dictionary: options?.dictionary,
            snippets: options?.snippets,
            whisperMode: options?.whisperMode,
          }),
        });

        if (!res.ok) {
          throw new Error(`Assistant API failed (${res.status})`);
        }

        const data = (await res.json()) as {
          reply?: string;
          polished?: string;
          tags?: string[];
          provider?: string;
          draft?: string | null;
          targetApp?: AppTarget | null;
          warning?: string;
          error?: string;
        };

        if (data.error) throw new Error(data.error);
        setProvider(data.provider ?? null);
        if (data.warning) setLastError(data.warning);

        const draft = data.draft?.trim() || null;
        const targetApp = data.targetApp ?? null;

        const assistantMessage: AssistantMessage = {
          id: createMessageId(),
          role: "assistant",
          content:
            data.reply ||
            data.polished ||
            "I couldn’t process that — try again.",
          createdAt: Date.now(),
          tags: data.tags,
          draft,
          targetApp,
        };

        setMessages((prev) => {
          const next = [...prev];
          if (data.polished && data.polished !== trimmed) {
            const idx = next.findIndex((m) => m.id === userMessage.id);
            if (idx >= 0) {
              next[idx] = {
                ...next[idx],
                content: data.polished!,
                raw: raw || trimmed,
                tags: data.tags,
              };
            }
          }
          return [...next, assistantMessage];
        });

        if (draft && targetApp) {
          insertDraftIntoApp(draft, targetApp);
        }
      } catch (error) {
        const msg =
          error instanceof Error ? error.message : "Something went wrong";
        setLastError(msg);
        setMessages((prev) => [
          ...prev,
          {
            id: createMessageId(),
            role: "assistant",
            content: `Something went wrong: ${msg}`,
            createdAt: Date.now(),
          },
        ]);
      } finally {
        setBusy(false);
      }
    },
    [messages, insertDraftIntoApp],
  );

  const value = useMemo(
    () => ({
      messages,
      busy,
      provider,
      lastError,
      sendText,
      clearChat,
      insertDraftIntoApp,
    }),
    [messages, busy, provider, lastError, sendText, clearChat, insertDraftIntoApp],
  );

  return (
    <AssistantContext.Provider value={value}>{children}</AssistantContext.Provider>
  );
}

export function useAssistant() {
  const ctx = useContext(AssistantContext);
  if (!ctx) throw new Error("useAssistant must be used within AssistantProvider");
  return ctx;
}
