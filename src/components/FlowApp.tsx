"use client";

import { useCallback, useEffect, useState } from "react";
import { refineSpeech, type RefineTag } from "@/lib/refine";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import { APP_META } from "@/lib/storage";
import { FlowBar } from "./FlowBar";
import { useFlow } from "./FlowProvider";
import { SidePanel, type PanelId } from "./SidePanel";
import { Workspace } from "./Workspace";

export function FlowApp() {
  const {
    dictionary,
    snippets,
    settings,
    updateSettings,
    bumpWordCount,
    activeApp,
    documents,
    appendToActiveApp,
    learnNameCorrection,
  } = useFlow();
  const [interim, setInterim] = useState("");
  const [tags, setTags] = useState<RefineTag[]>([]);
  const [panel, setPanel] = useState<PanelId>(null);

  const processSpeech = useCallback(
    (rawChunk: string) => {
      const contextText = documents[activeApp]?.text ?? "";
      const result = refineSpeech(rawChunk, {
        removeFillers: settings.removeFillers,
        autoPunctuation: settings.autoPunctuation && activeApp !== "cursor",
        numberedLists: settings.numberedLists,
        backtrack: settings.backtrack,
        style: settings.style,
        dictionary,
        snippets,
        syntaxAware: settings.syntaxAware && activeApp === "cursor",
        whisperMode: settings.whisperMode,
        contextText,
      });

      appendToActiveApp(result.text, result.raw);
      setTags(result.tags);
      bumpWordCount(result.text.split(/\s+/).filter(Boolean).length);
      setInterim("");

      if (settings.autoLearnNames) {
        for (const learned of result.learnedNames) {
          learnNameCorrection(learned.from, learned.to);
        }
      }
    },
    [
      documents,
      activeApp,
      settings,
      dictionary,
      snippets,
      appendToActiveApp,
      bumpWordCount,
      learnNameCorrection,
    ],
  );

  const { supported, listening, error, start, stop } = useSpeechRecognition({
    lang: settings.language,
    whisperMode: settings.whisperMode,
    onFinal: processSpeech,
    onInterim: setInterim,
  });

  const toggleListen = useCallback(() => {
    if (listening) stop();
    else start();
  }, [listening, start, stop]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (
        (event.metaKey || event.ctrlKey) &&
        event.shiftKey &&
        event.code === "Space"
      ) {
        event.preventDefault();
        toggleListen();
      }
      if (event.key === "Escape") setPanel(null);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [toggleListen]);

  return (
    <div className="relative flex min-h-screen flex-col bg-lumen text-vast">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_rgba(240,215,255,0.55),_transparent_45%),radial-gradient(ellipse_at_bottom_right,_rgba(255,169,70,0.2),_transparent_40%)]" />

      <header className="relative z-10 flex items-center justify-between px-5 py-4 md:px-8">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl border-2 border-vast bg-dawn px-3 py-2">
            <span className="font-display text-2xl leading-none">Flow</span>
          </div>
          <div>
            <p className="font-body text-sm font-bold">Wispr Flow clone</p>
            <p className="font-body text-xs text-vast/55">
              Speak anywhere · Edit live · Adapt to you
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setPanel("settings")}
          className="rounded-xl border-2 border-vast bg-lumen px-4 py-2 font-body text-sm font-semibold transition hover:bg-dawn"
        >
          Features
        </button>
      </header>

      <div className="relative z-10 flex min-h-0 flex-1 flex-col">
        <Workspace onDemo={processSpeech} />
      </div>

      <FlowBar
        listening={listening}
        supported={supported}
        error={error}
        interim={interim}
        tags={tags}
        language={settings.language}
        whisperMode={settings.whisperMode}
        activeAppLabel={APP_META[activeApp].label}
        onToggleListen={toggleListen}
        onLanguageChange={(language) => updateSettings({ language })}
        onWhisperToggle={() =>
          updateSettings({ whisperMode: !settings.whisperMode })
        }
        onOpenPanel={setPanel}
      />

      <SidePanel panel={panel} onClose={() => setPanel(null)} />
      {panel && (
        <button
          type="button"
          aria-label="Close panel overlay"
          className="fixed inset-0 z-[55] bg-vast/20"
          onClick={() => setPanel(null)}
        />
      )}
    </div>
  );
}
