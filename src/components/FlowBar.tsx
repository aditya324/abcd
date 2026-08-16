"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import type { RefineTag } from "@/lib/refine";

type FlowBarProps = {
  listening: boolean;
  supported: boolean;
  error: string | null;
  interim: string;
  tags: RefineTag[];
  language: string;
  whisperMode: boolean;
  onToggleListen: () => void;
  onLanguageChange: (lang: string) => void;
  onWhisperToggle: () => void;
  onOpenPanel: (panel: "dictionary" | "snippets" | "styles" | "team" | "settings") => void;
};

const languages = [
  { code: "en-US", label: "English" },
  { code: "es-ES", label: "Español" },
  { code: "hi-IN", label: "हिन्दी" },
  { code: "zh-CN", label: "中文" },
  { code: "ko-KR", label: "한국어" },
  { code: "ar-SA", label: "العربية" },
  { code: "fr-FR", label: "Français" },
  { code: "de-DE", label: "Deutsch" },
];

export function FlowBar({
  listening,
  supported,
  error,
  interim,
  tags,
  language,
  whisperMode,
  onToggleListen,
  onLanguageChange,
  onWhisperToggle,
  onOpenPanel,
}: FlowBarProps) {
  const [visibleTags, setVisibleTags] = useState<RefineTag[]>([]);

  useEffect(() => {
    if (!tags.length) return;
    setVisibleTags(tags);
    const timer = window.setTimeout(() => setVisibleTags([]), 2800);
    return () => window.clearTimeout(timer);
  }, [tags]);

  const status = useMemo(() => {
    if (!supported) return "Browser speech unsupported — paste demo text below";
    if (error) return error;
    if (listening && whisperMode) return "Listening quietly…";
    if (listening) return interim || "Listening…";
    return "Hold mic or press ⌘ + Shift + Space";
  }, [supported, error, listening, whisperMode, interim]);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
      <div className="pointer-events-auto w-full max-w-3xl">
        {visibleTags.length > 0 && (
          <div className="mb-3 flex flex-wrap justify-center gap-2">
            {visibleTags.map((tag) => (
              <span
                key={tag}
                className="animate-fade-up rounded-md bg-vast px-3 py-1 font-body text-xs font-semibold text-lumen"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        <div
          className={`flex items-center gap-3 rounded-[1.75rem] border-2 border-vast bg-lumen/95 px-3 py-3 shadow-[0_20px_60px_rgba(26,26,26,0.18)] backdrop-blur-md transition ${
            listening ? "ring-4 ring-glow/40" : ""
          }`}
        >
          <button
            type="button"
            onClick={onToggleListen}
            aria-pressed={listening}
            className={`relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-vast transition ${
              listening
                ? "animate-soft-pulse bg-flare text-lumen"
                : "bg-dawn hover:bg-glow"
            }`}
          >
            <Image src="/assets/mic-icon.svg" alt="" width={22} height={22} />
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <Image
                src="/assets/navbar_logo.svg"
                alt="Wispr Flow"
                width={88}
                height={20}
                className="h-5 w-auto"
              />
              {listening && (
                <span className="rounded-full bg-flare/15 px-2 py-0.5 font-body text-[0.65rem] font-bold uppercase tracking-wide text-flare">
                  Live
                </span>
              )}
            </div>
            <p className="mt-1 truncate font-body text-sm text-vast/70">{status}</p>
          </div>

          <select
            value={language}
            onChange={(e) => onLanguageChange(e.target.value)}
            className="hidden rounded-xl border-2 border-vast/15 bg-transparent px-2 py-2 font-body text-sm font-medium outline-none sm:block"
            aria-label="Language"
          >
            {languages.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onWhisperToggle}
            className={`hidden rounded-xl border-2 px-3 py-2 font-body text-xs font-bold uppercase tracking-wide transition md:inline-flex ${
              whisperMode
                ? "border-fathom bg-fathom text-lumen"
                : "border-vast/15 text-vast/70 hover:border-vast"
            }`}
          >
            Whisper
          </button>

          <div className="flex items-center gap-1">
            {(
              [
                ["dictionary", "Aa"],
                ["snippets", "⌘"],
                ["styles", "Aa·"],
                ["team", "Team"],
                ["settings", "···"],
              ] as const
            ).map(([panel, label]) => (
              <button
                key={panel}
                type="button"
                onClick={() => onOpenPanel(panel)}
                className="rounded-xl px-2.5 py-2 font-body text-xs font-semibold text-vast/70 transition hover:bg-vast/5 hover:text-vast"
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
