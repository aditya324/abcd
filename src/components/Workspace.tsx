"use client";

import { useMemo, useState } from "react";
import { useFlow } from "./FlowProvider";
import { APP_META, type AppTarget } from "@/lib/storage";
import { LANGUAGE_COUNT } from "@/lib/languages";

type WorkspaceProps = {
  onDemo: (raw: string) => void;
};

const APP_ORDER: AppTarget[] = [
  "notion",
  "gmail",
  "docs",
  "whatsapp",
  "cursor",
];

const FEATURE_DEMOS: Array<{
  id: string;
  label: string;
  description: string;
  sample: string;
  preferApp?: AppTarget;
}> = [
  {
    id: "anywhere",
    label: "Speak into any app",
    description: "Switch apps above — Flow keeps typing in the active field.",
    sample:
      "Hey team um can you review the launch notes before Friday question mark",
  },
  {
    id: "names",
    label: "Spells names right",
    description: "Context + dictionary fix uncommon names automatically.",
    sample:
      "I was talking to Cheyene earlier and Adithya said Wispr should meet with Dillon",
    preferApp: "notion",
  },
  {
    id: "languages",
    label: `${LANGUAGE_COUNT}+ languages`,
    description: "Pick a language in the Flow bar, then dictate.",
    sample: "Hola, ¿puedes revisar el documento por favor?",
  },
  {
    id: "whisper",
    label: "Whisper",
    description: "Enable Whisper in the Flow bar for quiet spaces.",
    sample: "quietly reminding you the deadline is tomorrow comma please confirm",
  },
  {
    id: "backtrack",
    label: "Backtrack",
    description: "Change your mind mid-sentence.",
    sample: "Let's meet at 2 actually 3",
  },
  {
    id: "fillers",
    label: "Remove fillers",
    description: "Um, uh, and pauses get cleaned.",
    sample: "Um I uh think we should basically ship the feature today",
  },
  {
    id: "lists",
    label: "Numbered lists",
    description: "Speak numbers into formatted lists.",
    sample: "Going to the store for 1. Apples 2. Bananas 3. Oranges",
  },
  {
    id: "punct",
    label: "Auto + spoken punctuation",
    description: "Say comma, period, question mark.",
    sample:
      "Can you check if the notes were sent out or if they are still waiting question mark",
  },
  {
    id: "adapt",
    label: "Adapts to you",
    description: "Tone shifts per app; dictionary learns as you go.",
    sample: "hey are you free for lunch tomorrow let's do 12 if that works",
    preferApp: "whatsapp",
  },
];

export function Workspace({ onDemo }: WorkspaceProps) {
  const {
    wordCount,
    settings,
    activeApp,
    setActiveApp,
    documents,
    setDocumentText,
  } = useFlow();
  const [showRaw, setShowRaw] = useState(true);
  const doc = documents[activeApp];

  const placeholder = useMemo(() => {
    switch (activeApp) {
      case "gmail":
        return "Compose email… Flow types wherever the cursor is.";
      case "docs":
        return "Start a Google Doc with your voice…";
      case "whatsapp":
        return "Message…";
      case "cursor":
        return "// Dictate code, filenames, and variables…";
      default:
        return "Write in Notion with your voice…";
    }
  }, [activeApp]);

  return (
    <section className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-vast/10 px-5 py-4 md:px-8">
        <div>
          <p className="font-body text-xs font-semibold uppercase tracking-[0.12em] text-vast/45">
            Speak into any app
          </p>
          <h1 className="heading-display text-3xl md:text-4xl">
            Flow works everywhere
          </h1>
          <p className="mt-1 max-w-2xl font-body text-sm text-vast/65">
            Notion, Gmail, Google Docs, WhatsApp, Cursor — anything with a text
            field. Flow edits while you speak and adapts to each app.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-dawn px-3 py-1 font-body text-xs font-semibold">
            {wordCount.toLocaleString()} words
          </span>
          <span className="rounded-full bg-lumen-dark px-3 py-1 font-body text-xs font-semibold capitalize">
            {settings.style} tone
          </span>
          {settings.whisperMode && (
            <span className="rounded-full bg-fathom/10 px-3 py-1 font-body text-xs font-semibold text-fathom">
              Whisper on
            </span>
          )}
          {settings.privacyMode && (
            <span className="rounded-full bg-vast/5 px-3 py-1 font-body text-xs font-semibold text-vast/60">
              Privacy mode
            </span>
          )}
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto px-5 py-4 md:px-8">
        {APP_ORDER.map((app) => {
          const meta = APP_META[app];
          const active = app === activeApp;
          return (
            <button
              key={app}
              type="button"
              onClick={() => setActiveApp(app)}
              className={`min-w-[8.5rem] rounded-2xl border-2 px-4 py-3 text-left transition ${
                active
                  ? "-rotate-1 border-vast bg-glow shadow-pill"
                  : "border-vast/15 bg-lumen hover:border-vast/40"
              }`}
            >
              <div className="font-body text-sm font-bold">{meta.label}</div>
              <div className="font-body text-xs text-vast/55">{meta.hint}</div>
            </button>
          );
        })}
      </div>

      <div className="mx-5 mb-3 overflow-x-auto md:mx-8">
        <div className="flex min-w-max gap-2 pb-2">
          {FEATURE_DEMOS.map((demo) => (
            <button
              key={demo.id}
              type="button"
              title={demo.description}
              onClick={() => {
                if (demo.preferApp) setActiveApp(demo.preferApp);
                onDemo(demo.sample);
              }}
              className="rounded-full border-2 border-vast/15 bg-lumen px-3 py-1.5 font-body text-xs font-semibold transition hover:border-vast hover:bg-dawn"
            >
              {demo.label}
            </button>
          ))}
        </div>
      </div>

      <AppChrome
        app={activeApp}
        value={doc.text}
        rawValue={doc.raw}
        placeholder={placeholder}
        showRaw={showRaw}
        onToggleRaw={() => setShowRaw((v) => !v)}
        onChange={(text) => setDocumentText(activeApp, text)}
      />
    </section>
  );
}

function AppChrome({
  app,
  value,
  rawValue,
  placeholder,
  showRaw,
  onToggleRaw,
  onChange,
}: {
  app: AppTarget;
  value: string;
  rawValue: string;
  placeholder: string;
  showRaw: boolean;
  onToggleRaw: () => void;
  onChange: (value: string) => void;
}) {
  const shellClass =
    app === "whatsapp"
      ? "bg-[#efeae2]"
      : app === "cursor"
        ? "bg-[#1e1e1e] text-[#d4d4d4]"
        : app === "gmail"
          ? "bg-white"
          : "bg-[linear-gradient(165deg,#ffffeb_0%,#f7f0ff_48%,#ffe2b8_100%)]";

  return (
    <div
      className={`relative mx-3 mb-4 flex min-h-[22rem] flex-1 flex-col overflow-hidden rounded-[1.75rem] border-2 border-vast shadow-[8px_8px_0_rgba(26,26,26,0.08)] md:mx-5 ${shellClass}`}
    >
      <div
        className={`flex items-center justify-between border-b px-5 py-3 ${
          app === "cursor" ? "border-white/10" : "border-vast/10"
        }`}
      >
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-flare" />
          <span className="h-3 w-3 rounded-full bg-glow" />
          <span className="h-3 w-3 rounded-full bg-fathom/40" />
          <span
            className={`ml-3 font-body text-sm font-semibold ${
              app === "cursor" ? "text-white/70" : "text-vast/70"
            }`}
          >
            {APP_META[app].label}
            {app === "gmail" && " — Compose"}
            {app === "whatsapp" && " — Chat"}
            {app === "cursor" && " — editor"}
          </span>
        </div>
        <button
          type="button"
          onClick={onToggleRaw}
          className={`rounded-lg px-2 py-1 font-body text-xs font-semibold ${
            app === "cursor"
              ? "text-white/60 hover:bg-white/10"
              : "text-vast/60 hover:bg-vast/5"
          }`}
        >
          {showRaw ? "Hide raw" : "Show raw"}
        </button>
      </div>

      {app === "gmail" && (
        <div className="space-y-2 border-b border-vast/10 px-5 py-3 font-body text-sm text-vast/55">
          <div>
            <span className="font-semibold text-vast/70">To</span> team@company.com
          </div>
          <div>
            <span className="font-semibold text-vast/70">Subject</span> Quick update
          </div>
        </div>
      )}

      {app === "whatsapp" && (
        <div className="border-b border-vast/10 bg-[#075e54] px-5 py-3 font-body text-sm font-semibold text-white">
          Team chat
        </div>
      )}

      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`min-h-[20rem] flex-1 resize-none bg-transparent px-5 py-5 outline-none md:px-8 md:py-8 ${
          app === "cursor"
            ? "font-mono text-[0.95rem] leading-relaxed placeholder:text-white/30"
            : app === "whatsapp"
              ? "font-body text-base leading-relaxed placeholder:text-vast/40"
              : "font-body text-lg leading-relaxed placeholder:text-vast/35 md:text-xl"
        }`}
      />

      {showRaw && rawValue && (
        <div
          className={`border-t px-5 py-4 md:px-8 ${
            app === "cursor"
              ? "border-white/10 bg-black/30"
              : "border-vast/10 bg-vast/5"
          }`}
        >
          <p
            className={`mb-1 font-body text-xs font-bold uppercase tracking-wide ${
              app === "cursor" ? "text-white/40" : "text-vast/45"
            }`}
          >
            You said (raw)
          </p>
          <p
            className={`font-body text-sm line-through ${
              app === "cursor"
                ? "text-white/50 decoration-flare/40"
                : "text-vast/65 decoration-pulse/30"
            }`}
          >
            {rawValue}
          </p>
        </div>
      )}
    </div>
  );
}
