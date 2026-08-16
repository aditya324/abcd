"use client";

import { useCallback, useState } from "react";
import { refineSpeech, type RefineTag } from "@/core";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import { APP_META } from "@/lib/storage";
import { FlowBar } from "./FlowBar";
import { useFlow } from "./FlowProvider";
import type { PanelId } from "./SidePanel";
import { Workspace } from "./Workspace";

type DictateScreenProps = {
  onOpenPanel: (panel: NonNullable<PanelId>) => void;
};

export function DictateScreen({ onOpenPanel }: DictateScreenProps) {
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

  return (
    <div className="relative flex h-full min-h-0 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto pb-40">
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
        onToggleListen={() => (listening ? stop() : start())}
        onLanguageChange={(language) => updateSettings({ language })}
        onWhisperToggle={() =>
          updateSettings({ whisperMode: !settings.whisperMode })
        }
        onOpenPanel={onOpenPanel}
      />
    </div>
  );
}
