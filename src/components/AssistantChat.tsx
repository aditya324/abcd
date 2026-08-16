"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useAssistant } from "./AssistantProvider";
import { useFlow } from "./FlowProvider";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import { refineSpeech } from "@/core";
import { FLOW_LANGUAGES, LANGUAGE_COUNT } from "@/lib/languages";
import { APP_META, type AppTarget } from "@/lib/storage";

const QUICK_PROMPTS = [
  "Write me an email about the project delay",
  "Draft a Notion note for today’s standup",
  "Write a WhatsApp message saying I’ll be late",
  "Polish: um we should ship on Friday",
];

const INSERT_APPS: AppTarget[] = [
  "gmail",
  "notion",
  "docs",
  "whatsapp",
  "cursor",
];

export function AssistantChat() {
  const {
    messages,
    busy,
    provider,
    lastError,
    sendText,
    clearChat,
    insertDraftIntoApp,
  } = useAssistant();
  const { settings, updateSettings, dictionary, snippets, learnNameCorrection } =
    useFlow();
  const [input, setInput] = useState("");
  const [interim, setInterim] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, busy, interim]);

  const handleFinal = async (raw: string) => {
    const refined = refineSpeech(raw, {
      style: settings.style,
      dictionary,
      snippets,
      whisperMode: settings.whisperMode,
    });
    if (settings.autoLearnNames) {
      for (const learned of refined.learnedNames) {
        learnNameCorrection(learned.from, learned.to);
      }
    }
    setInterim("");
    await sendText(refined.text, raw, {
      style: settings.style,
      dictionary,
      snippets,
      whisperMode: settings.whisperMode,
    });
  };

  const { supported, listening, error, start, stop } = useSpeechRecognition({
    lang: settings.language,
    whisperMode: settings.whisperMode,
    onFinal: (text) => {
      void handleFinal(text);
    },
    onInterim: setInterim,
  });

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!input.trim() || busy) return;
    const value = input;
    setInput("");
    await sendText(value, undefined, {
      style: settings.style,
      dictionary,
      snippets,
      whisperMode: settings.whisperMode,
    });
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 items-center justify-between gap-3 px-4 pb-2 pt-1">
        <div>
          <p className="font-body text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-vast/45">
            Personal assistant
          </p>
          <h1 className="heading-display text-[2rem] leading-none">Flow</h1>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-dawn px-2.5 py-1 font-body text-[0.65rem] font-semibold">
            {provider === "openai" ? "AI on" : "On-device"}
          </span>
          <button
            type="button"
            onClick={clearChat}
            className="rounded-full border border-vast/15 px-2.5 py-1 font-body text-[0.65rem] font-semibold text-vast/60"
          >
            Clear
          </button>
        </div>
      </div>

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 pb-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[92%] rounded-3xl px-4 py-3 font-body text-[0.95rem] leading-relaxed ${
                message.role === "user"
                  ? "rounded-br-md bg-vast text-lumen"
                  : "rounded-bl-md border border-vast/10 bg-lumen/90 text-vast shadow-sm"
              }`}
            >
              <p className="whitespace-pre-wrap">{message.content}</p>
              {message.raw && message.raw !== message.content && (
                <p className="mt-2 text-xs opacity-60 line-through">{message.raw}</p>
              )}
              {message.draft && (
                <div className="mt-3 rounded-2xl border border-vast/10 bg-dawn/30 p-3">
                  <p className="mb-1 font-body text-[0.65rem] font-bold uppercase tracking-wide text-vast/50">
                    Draft
                    {message.targetApp
                      ? ` → ${APP_META[message.targetApp].label}`
                      : ""}
                  </p>
                  <p className="whitespace-pre-wrap text-sm">{message.draft}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {INSERT_APPS.map((app) => (
                      <button
                        key={app}
                        type="button"
                        onClick={() =>
                          insertDraftIntoApp(message.draft || "", app)
                        }
                        className={`rounded-full border px-2.5 py-1 font-body text-[0.65rem] font-bold ${
                          message.targetApp === app
                            ? "border-vast bg-glow"
                            : "border-vast/20 bg-lumen"
                        }`}
                      >
                        {APP_META[app].label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {message.role === "assistant" &&
                !message.draft &&
                message.id !== "welcome" &&
                message.content.length > 60 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    <span className="w-full font-body text-[0.65rem] font-semibold text-vast/45">
                      Insert reply into app:
                    </span>
                    {INSERT_APPS.map((app) => (
                      <button
                        key={app}
                        type="button"
                        onClick={() => insertDraftIntoApp(message.content, app)}
                        className="rounded-full border border-vast/20 bg-lumen px-2.5 py-1 font-body text-[0.65rem] font-bold"
                      >
                        {APP_META[app].label}
                      </button>
                    ))}
                  </div>
                )}
            </div>
          </div>
        ))}

        {(busy || interim) && (
          <div className="flex justify-start">
            <div className="rounded-3xl rounded-bl-md border border-vast/10 bg-dawn/50 px-4 py-3 font-body text-sm text-vast/70">
              {interim ? `Hearing: ${interim}` : "Writing into your apps…"}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="shrink-0 border-t border-vast/10 bg-lumen/95 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur">
        <div className="mb-2 flex gap-2 overflow-x-auto pb-1">
          {QUICK_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={busy}
              onClick={() =>
                void sendText(prompt, undefined, {
                  style: settings.style,
                  dictionary,
                  snippets,
                  whisperMode: settings.whisperMode,
                })
              }
              className="shrink-0 rounded-full border border-vast/15 bg-lumen px-3 py-1.5 font-body text-xs font-semibold text-vast/75"
            >
              {prompt}
            </button>
          ))}
        </div>

        <form onSubmit={onSubmit} className="flex items-end gap-2">
          <button
            type="button"
            onClick={() => (listening ? stop() : start())}
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-vast transition ${
              listening
                ? settings.whisperMode
                  ? "animate-soft-pulse bg-fathom text-lumen"
                  : "animate-soft-pulse bg-flare text-lumen"
                : "bg-dawn"
            }`}
            aria-label={listening ? "Stop listening" : "Start listening"}
          >
            <span className="font-body text-xs font-bold">
              {listening ? "•••" : "MIC"}
            </span>
          </button>

          <div className="min-w-0 flex-1 rounded-3xl border-2 border-vast/15 bg-white/70 px-3 py-2">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={1}
              placeholder={
                supported
                  ? "Ask Flow to write an email…"
                  : "Type to Flow (mic needs Chrome)…"
              }
              className="max-h-28 w-full resize-none bg-transparent font-body text-sm outline-none placeholder:text-vast/40"
            />
            <div className="mt-1 flex items-center justify-between gap-2">
              <select
                value={settings.language}
                onChange={(e) => updateSettings({ language: e.target.value })}
                className="max-w-[8rem] bg-transparent font-body text-[0.65rem] text-vast/55 outline-none"
                suppressHydrationWarning
              >
                {FLOW_LANGUAGES.slice(0, 40).map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.label}
                  </option>
                ))}
                <option disabled>── {LANGUAGE_COUNT}+ total ──</option>
                {FLOW_LANGUAGES.slice(40).map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() =>
                  updateSettings({ whisperMode: !settings.whisperMode })
                }
                className={`rounded-full px-2 py-0.5 font-body text-[0.65rem] font-bold uppercase ${
                  settings.whisperMode
                    ? "bg-fathom text-lumen"
                    : "bg-vast/5 text-vast/50"
                }`}
              >
                Whisper
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={busy || !input.trim()}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-vast bg-vast font-body text-xs font-bold text-lumen disabled:opacity-40"
          >
            GO
          </button>
        </form>
        {(error || lastError) && (
          <p className="mt-2 px-1 font-body text-xs text-pulse">
            {error || lastError}
          </p>
        )}
      </div>
    </div>
  );
}
