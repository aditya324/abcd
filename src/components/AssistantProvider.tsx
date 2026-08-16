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
import type { DictionaryEntry, Snippet, WritingStyle } from "@/lib/storage";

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
  sendText: (text: string, raw?: string, options?: SendOptions) => Promise<void>;
  clearChat: () => void;
};

const AssistantContext = createContext<AssistantContextValue | null>(null);

function welcomeMessages(): AssistantMessage[] {
  return [
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hi — I’m Flow, your personal voice assistant.\nTalk to me, dictate notes, draft emails, or switch to Dictate to write into any app.\nBuilt to move to mobile next.",
      createdAt: Date.now(),
    },
  ];
}

function loadMessages(): AssistantMessage[] {
  if (typeof window === "undefined") return [];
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
  const [messages, setMessages] = useState<AssistantMessage[]>([]);
  const [busy, setBusy] = useState(false);
  const [provider, setProvider] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setMessages(loadMessages());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(CHAT_KEY, JSON.stringify(messages.slice(-80)));
  }, [messages, ready]);

  const clearChat = useCallback(() => {
    setMessages(welcomeMessages());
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

        const data = (await res.json()) as {
          reply?: string;
          polished?: string;
          tags?: string[];
          provider?: string;
        };

        setProvider(data.provider ?? null);

        const assistantMessage: AssistantMessage = {
          id: createMessageId(),
          role: "assistant",
          content:
            data.reply ||
            data.polished ||
            "I couldn’t process that — try again.",
          createdAt: Date.now(),
          tags: data.tags,
        };

        setMessages((prev) => {
          const next = [...prev];
          if (data.polished && data.polished !== trimmed) {
            const idx = next.findIndex((m) => m.id === userMessage.id);
            if (idx >= 0) {
              next[idx] = {
                ...next[idx],
                content: data.polished,
                raw: raw || trimmed,
                tags: data.tags,
              };
            }
          }
          return [...next, assistantMessage];
        });
      } catch {
        setMessages((prev) => [
          ...prev,
          {
            id: createMessageId(),
            role: "assistant",
            content: "Something went wrong reaching the assistant. Try again.",
            createdAt: Date.now(),
          },
        ]);
      } finally {
        setBusy(false);
      }
    },
    [messages],
  );

  const value = useMemo(
    () => ({ messages, busy, provider, sendText, clearChat }),
    [messages, busy, provider, sendText, clearChat],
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
