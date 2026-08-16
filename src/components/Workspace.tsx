"use client";

import { useMemo, useState } from "react";
import { useFlow } from "./FlowProvider";

export type AppTarget = "notes" | "email" | "chat" | "code";

type WorkspaceProps = {
  activeApp: AppTarget;
  onAppChange: (app: AppTarget) => void;
  value: string;
  rawValue: string;
  onChange: (value: string) => void;
  onDemoDictate: () => void;
};

const apps: Array<{ id: AppTarget; label: string; hint: string }> = [
  { id: "notes", label: "Notes", hint: "Notion-style doc" },
  { id: "email", label: "Email", hint: "Gmail compose" },
  { id: "chat", label: "Chat", hint: "Slack / iMessage" },
  { id: "code", label: "Code", hint: "Cursor editor" },
];

export function Workspace({
  activeApp,
  onAppChange,
  value,
  rawValue,
  onChange,
  onDemoDictate,
}: WorkspaceProps) {
  const { wordCount, settings } = useFlow();
  const [showRaw, setShowRaw] = useState(false);

  const placeholder = useMemo(() => {
    switch (activeApp) {
      case "email":
        return "Compose an email with your voice…";
      case "chat":
        return "Message…";
      case "code":
        return "// Dictate code, filenames, and variables…";
      default:
        return "Start speaking. Flow writes polished text here.";
    }
  }, [activeApp]);

  return (
    <section className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-vast/10 px-5 py-4 md:px-8">
        <div>
          <p className="font-body text-xs font-semibold uppercase tracking-[0.12em] text-vast/45">
            Anywhere you type
          </p>
          <h1 className="heading-display text-3xl md:text-4xl">Flow workspace</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-dawn px-3 py-1 font-body text-xs font-semibold">
            {wordCount.toLocaleString()} words flowed
          </span>
          <span className="rounded-full bg-lumen-dark px-3 py-1 font-body text-xs font-semibold capitalize">
            {settings.style} style
          </span>
          {settings.privacyMode && (
            <span className="rounded-full bg-fathom/10 px-3 py-1 font-body text-xs font-semibold text-fathom">
              Privacy mode
            </span>
          )}
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto px-5 py-4 md:px-8">
        {apps.map((app) => {
          const active = app.id === activeApp;
          return (
            <button
              key={app.id}
              type="button"
              onClick={() => onAppChange(app.id)}
              className={`rounded-2xl border-2 px-4 py-3 text-left transition ${
                active
                  ? "-rotate-1 border-vast bg-glow shadow-pill"
                  : "border-vast/15 bg-lumen hover:border-vast/40"
              }`}
            >
              <div className="font-body text-sm font-bold">{app.label}</div>
              <div className="font-body text-xs text-vast/55">{app.hint}</div>
            </button>
          );
        })}
      </div>

      <div className="relative mx-5 mb-28 flex min-h-[28rem] flex-1 flex-col overflow-hidden rounded-[2rem] border-2 border-vast bg-[linear-gradient(165deg,#ffffeb_0%,#f7f0ff_48%,#ffe2b8_100%)] shadow-[10px_10px_0_rgba(26,26,26,0.08)] md:mx-8">
        <div className="flex items-center justify-between border-b border-vast/10 px-5 py-3">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-flare" />
            <span className="h-3 w-3 rounded-full bg-glow" />
            <span className="h-3 w-3 rounded-full bg-fathom/40" />
            <span className="ml-3 font-body text-sm font-semibold text-vast/70">
              {apps.find((a) => a.id === activeApp)?.label}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowRaw((v) => !v)}
              className="rounded-lg px-2 py-1 font-body text-xs font-semibold text-vast/60 hover:bg-vast/5"
            >
              {showRaw ? "Hide raw" : "Show raw"}
            </button>
            <button
              type="button"
              onClick={onDemoDictate}
              className="rounded-lg bg-vast px-3 py-1.5 font-body text-xs font-semibold text-lumen"
            >
              Try demo speech
            </button>
          </div>
        </div>

        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`min-h-[22rem] flex-1 resize-none bg-transparent px-5 py-5 outline-none placeholder:text-vast/35 md:px-8 md:py-8 ${
            activeApp === "code"
              ? "font-mono text-[0.95rem] leading-relaxed"
              : "font-body text-lg leading-relaxed md:text-xl"
          }`}
        />

        {showRaw && rawValue && (
          <div className="border-t border-vast/10 bg-vast/5 px-5 py-4 md:px-8">
            <p className="mb-1 font-body text-xs font-bold uppercase tracking-wide text-vast/45">
              Raw speech
            </p>
            <p className="font-body text-sm text-vast/65 line-through decoration-pulse/30">
              {rawValue}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
