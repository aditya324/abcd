"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { refineSpeech } from "@/core";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import { openInRealApp } from "@/lib/openExternal";
import { APP_META, type AppTarget } from "@/lib/storage";
import { useAssistant } from "./AssistantProvider";
import { useFlow } from "./FlowProvider";
import { SidePanel, type PanelId } from "./SidePanel";

const DESTINATIONS: Array<{ app: AppTarget; label: string; blurb: string }> = [
  { app: "gmail", label: "Open Gmail", blurb: "Prefills a new email" },
  { app: "notion", label: "Open Notion", blurb: "New page · paste draft" },
  { app: "docs", label: "Open Docs", blurb: "New doc · paste draft" },
  { app: "whatsapp", label: "Open WhatsApp", blurb: "Prefills the message" },
];

const STARTERS = [
  "Write an email about a project delay",
  "Make a short meeting note",
  "Text that I’ll be 10 minutes late",
];

export function SimpleApp() {
  const {
    messages,
    busy,
    lastError,
    sendText,
    clearChat,
    insertDraftIntoApp,
  } = useAssistant();
  const { settings, dictionary, snippets, learnNameCorrection, documents } =
    useFlow();

  const [input, setInput] = useState("");
  const [interim, setInterim] = useState("");
  const [panel, setPanel] = useState<PanelId>(null);
  const [showSaved, setShowSaved] = useState(false);
  const [savedFlash, setSavedFlash] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const latestDraft = [...messages]
    .reverse()
    .find((m) => m.role === "assistant" && m.draft);
  const hasStarted = messages.some((m) => m.id !== "welcome");

  useEffect(() => {
    document.documentElement.style.height = "100%";
    document.body.style.height = "100%";
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, busy, interim, latestDraft]);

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

  function saveDraft(app: AppTarget, text: string) {
    insertDraftIntoApp(text, app);
    setSavedFlash(`Saved to ${APP_META[app].label}`);
    window.setTimeout(() => setSavedFlash(null), 2500);
  }

  async function openDraft(app: AppTarget, text: string) {
    // Keep a local copy in Saved, then open the real app
    insertDraftIntoApp(text, app);
    const result = await openInRealApp(app, text);
    setSavedFlash(result.hint);
    window.setTimeout(() => setSavedFlash(null), 4500);
  }

  const visibleMessages = messages.filter((m) => m.id !== "welcome" || !hasStarted);

  return (
    <div className="relative mx-auto flex h-[100dvh] w-full max-w-md flex-col overflow-hidden bg-lumen text-vast md:my-4 md:h-[calc(100dvh-2rem)] md:rounded-[2rem] md:border-2 md:border-vast/10 md:shadow-xl">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(240,215,255,0.45),_transparent_55%)]" />

      <header className="relative z-10 flex items-center justify-between px-5 pb-2 pt-[max(1rem,env(safe-area-inset-top))]">
        <div>
          <p className="font-display text-3xl leading-none">Flow</p>
          <p className="mt-1 font-body text-sm text-vast/55">Talk. It writes.</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setShowSaved(true)}
            className="rounded-full border border-vast/15 px-3 py-1.5 font-body text-xs font-semibold"
          >
            Saved
          </button>
          <button
            type="button"
            onClick={() => setPanel("settings")}
            className="rounded-full border border-vast/15 px-3 py-1.5 font-body text-xs font-semibold"
          >
            Settings
          </button>
        </div>
      </header>

      {(savedFlash || lastError) && (
        <div
          className={`relative z-10 mx-5 mb-2 rounded-2xl px-3 py-2 font-body text-sm font-semibold ${
            lastError && !savedFlash
              ? "border border-pulse/30 bg-pulse/10 text-pulse"
              : "border border-fathom/30 bg-fathom/10 text-fathom"
          }`}
        >
          {savedFlash || lastError}
        </div>
      )}

      <main className="relative z-10 min-h-0 flex-1 overflow-y-auto px-5 pb-4">
        {!hasStarted ? (
          <EmptyState
            onPick={(prompt) =>
              void sendText(prompt, undefined, {
                style: settings.style,
                dictionary,
                snippets,
              })
            }
            busy={busy}
          />
        ) : (
          <div className="space-y-4 pt-2">
            <div className="flex items-center justify-between">
              <p className="font-body text-xs font-semibold uppercase tracking-wide text-vast/40">
                Conversation
              </p>
              <button
                type="button"
                onClick={clearChat}
                className="font-body text-xs font-semibold text-vast/45"
              >
                Start over
              </button>
            </div>

            {visibleMessages.map((message) => {
              if (message.id === "welcome") return null;
              const isUser = message.role === "user";
              return (
                <div
                  key={message.id}
                  className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[90%] rounded-3xl px-4 py-3 font-body text-[0.95rem] leading-relaxed ${
                      isUser
                        ? "rounded-br-lg bg-vast text-lumen"
                        : "rounded-bl-lg bg-white/80 text-vast shadow-sm ring-1 ring-vast/10"
                    }`}
                  >
                    <p className="whitespace-pre-wrap">
                      {isUser
                        ? message.content
                        : message.draft
                          ? message.content.split("\n")[0]
                          : message.content}
                    </p>
                  </div>
                </div>
              );
            })}

            {busy && (
              <p className="font-body text-sm text-vast/50">
                {interim ? `Hearing: ${interim}` : "Writing…"}
              </p>
            )}
            <div ref={bottomRef} />
          </div>
        )}
      </main>

      {latestDraft?.draft && (
        <section className="relative z-10 mx-4 mb-3 shrink-0 rounded-[1.75rem] border-2 border-vast bg-white p-4 shadow-[0_12px_40px_rgba(26,26,26,0.08)]">
          <p className="font-body text-xs font-bold uppercase tracking-wide text-vast/45">
            Step 3 · Open the real app
          </p>
          <p className="mt-1 font-body text-xs text-vast/50">
            Gmail & WhatsApp get the text filled in. Notion & Docs open a new
            page — draft is copied, just paste (⌘/Ctrl + V).
          </p>
          <p className="mt-2 max-h-28 overflow-y-auto whitespace-pre-wrap font-body text-sm leading-relaxed text-vast/85">
            {latestDraft.draft}
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {DESTINATIONS.map((dest) => (
              <button
                key={dest.app}
                type="button"
                onClick={() => void openDraft(dest.app, latestDraft.draft || "")}
                className={`rounded-2xl border-2 px-3 py-3 text-left transition ${
                  latestDraft.targetApp === dest.app
                    ? "border-vast bg-glow"
                    : "border-vast/15 bg-lumen hover:border-vast/40"
                }`}
              >
                <span className="block font-body text-sm font-bold">{dest.label}</span>
                <span className="block font-body text-[0.7rem] text-vast/50">
                  {dest.blurb}
                </span>
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              void navigator.clipboard?.writeText(latestDraft.draft || "");
              setSavedFlash("Draft copied — paste anywhere");
              window.setTimeout(() => setSavedFlash(null), 2500);
            }}
            className="mt-2 w-full rounded-2xl border border-vast/15 py-2.5 font-body text-xs font-semibold text-vast/70"
          >
            Copy only
          </button>
        </section>
      )}

      <footer className="relative z-10 shrink-0 border-t border-vast/10 bg-lumen/95 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur">
        {!latestDraft?.draft && hasStarted && (
          <p className="mb-2 text-center font-body text-xs text-vast/45">
            Keep talking, or type below
          </p>
        )}
        {!hasStarted && (
          <p className="mb-3 text-center font-body text-sm font-medium text-vast/60">
            Tap the mic and say what you need
          </p>
        )}

        <form onSubmit={onSubmit} className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => (listening ? stop() : start())}
            className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 border-vast transition ${
              listening
                ? "animate-soft-pulse bg-flare text-lumen"
                : "bg-dawn hover:bg-glow"
            }`}
            aria-label={listening ? "Stop" : "Speak"}
          >
            <span className="font-body text-sm font-bold">
              {listening ? "Stop" : "Speak"}
            </span>
          </button>

          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              supported ? "Or type here…" : "Type here (mic needs Chrome)"
            }
            className="h-14 min-w-0 flex-1 rounded-full border-2 border-vast/15 bg-white/80 px-5 font-body text-sm outline-none placeholder:text-vast/35 focus:border-vast"
          />

          <button
            type="submit"
            disabled={busy || !input.trim()}
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-vast bg-vast font-body text-xs font-bold text-lumen disabled:opacity-35"
          >
            Send
          </button>
        </form>
        {error && (
          <p className="mt-2 text-center font-body text-xs text-pulse">{error}</p>
        )}
      </footer>

      {showSaved && (
        <SavedSheet
          documents={documents}
          onClose={() => setShowSaved(false)}
        />
      )}

      <SidePanel panel={panel} onClose={() => setPanel(null)} />
      {panel && (
        <button
          type="button"
          aria-label="Close settings"
          className="fixed inset-0 z-[55] bg-vast/25"
          onClick={() => setPanel(null)}
        />
      )}
    </div>
  );
}

function EmptyState({
  onPick,
  busy,
}: {
  onPick: (prompt: string) => void;
  busy: boolean;
}) {
  return (
    <div className="flex h-full flex-col justify-center gap-8 py-6">
      <ol className="space-y-4">
        {[
          { n: "1", t: "Speak", d: "Tell Flow what to write" },
          { n: "2", t: "Flow cleans it", d: "You get a ready draft" },
          { n: "3", t: "Open the app", d: "Gmail, Notion, Docs, or WhatsApp" },
        ].map((step) => (
          <li key={step.n} className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-dawn font-display text-xl">
              {step.n}
            </span>
            <div>
              <p className="font-body text-base font-bold">{step.t}</p>
              <p className="font-body text-sm text-vast/55">{step.d}</p>
            </div>
          </li>
        ))}
      </ol>

      <div>
        <p className="mb-2 font-body text-xs font-semibold uppercase tracking-wide text-vast/40">
          Try one
        </p>
        <div className="flex flex-col gap-2">
          {STARTERS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={busy}
              onClick={() => onPick(prompt)}
              className="rounded-2xl border border-vast/15 bg-white/70 px-4 py-3 text-left font-body text-sm font-medium hover:border-vast/40"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function SavedSheet({
  documents,
  onClose,
}: {
  documents: Record<AppTarget, { text: string; raw: string }>;
  onClose: () => void;
}) {
  const items = (Object.keys(documents) as AppTarget[])
    .map((app) => ({ app, text: documents[app].text.trim() }))
    .filter((item) => item.text.length > 0);

  return (
    <div className="absolute inset-0 z-50 flex flex-col bg-lumen/95 backdrop-blur">
      <div className="flex items-center justify-between px-5 pb-3 pt-[max(1rem,env(safe-area-inset-top))]">
        <h2 className="font-display text-3xl">Saved</h2>
        <button
          type="button"
          onClick={onClose}
          className="rounded-full border-2 border-vast px-3 py-1 font-body text-sm font-semibold"
        >
          Close
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-8">
        {items.length === 0 ? (
          <p className="font-body text-sm text-vast/55">
            Nothing saved yet. Speak, then tap Open Gmail / Notion / Docs.
          </p>
        ) : (
          <ul className="space-y-3">
            {items.map((item) => (
              <li
                key={item.app}
                className="rounded-3xl border border-vast/10 bg-white p-4"
              >
                <p className="font-body text-xs font-bold uppercase tracking-wide text-vast/45">
                  {APP_META[item.app].label}
                </p>
                <p className="mt-2 whitespace-pre-wrap font-body text-sm leading-relaxed">
                  {item.text}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
