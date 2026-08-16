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
  APP_META,
  loadFlowState,
  saveFlowState,
  uid,
  type AppDocument,
  type AppTarget,
  type DictionaryEntry,
  type FlowSettings,
  type FlowState,
  type Snippet,
  type WritingStyle,
} from "@/lib/storage";

type FlowContextValue = {
  ready: boolean;
  dictionary: DictionaryEntry[];
  snippets: Snippet[];
  settings: FlowSettings;
  wordCount: number;
  activeApp: AppTarget;
  documents: Record<AppTarget, AppDocument>;
  setActiveApp: (app: AppTarget) => void;
  setDocumentText: (app: AppTarget, text: string) => void;
  setDocumentRaw: (app: AppTarget, raw: string) => void;
  appendToActiveApp: (polished: string, raw: string) => void;
  writeToApp: (app: AppTarget, text: string, mode?: "replace" | "append") => void;
  addDictionaryEntry: (
    word: string,
    replacement?: string,
    shared?: boolean,
    learned?: boolean,
  ) => void;
  learnNameCorrection: (from: string, to: string) => void;
  removeDictionaryEntry: (id: string) => void;
  addSnippet: (cue: string, expansion: string, shared?: boolean) => void;
  removeSnippet: (id: string) => void;
  updateSettings: (patch: Partial<FlowSettings>) => void;
  setStyle: (style: WritingStyle) => void;
  bumpWordCount: (count: number) => void;
  effectiveStyle: WritingStyle;
};

const FlowContext = createContext<FlowContextValue | null>(null);

export function FlowProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<FlowState>(() => loadFlowState());

  useEffect(() => {
    setState(loadFlowState());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    saveFlowState(state);
  }, [state, ready]);

  const setActiveApp = useCallback((app: AppTarget) => {
    setState((prev) => {
      const nextStyle =
        prev.settings.adaptStylePerApp && APP_META[app]
          ? APP_META[app].defaultStyle
          : prev.settings.style;
      return {
        ...prev,
        activeApp: app,
        settings: {
          ...prev.settings,
          style: nextStyle,
          syntaxAware: app === "cursor" ? true : prev.settings.syntaxAware,
        },
      };
    });
  }, []);

  const setDocumentText = useCallback((app: AppTarget, text: string) => {
    setState((prev) => ({
      ...prev,
      documents: {
        ...prev.documents,
        [app]: { ...prev.documents[app], text },
      },
    }));
  }, []);

  const setDocumentRaw = useCallback((app: AppTarget, raw: string) => {
    setState((prev) => ({
      ...prev,
      documents: {
        ...prev.documents,
        [app]: { ...prev.documents[app], raw },
      },
    }));
  }, []);

  const appendToActiveApp = useCallback((polished: string, raw: string) => {
    setState((prev) => {
      const current = prev.documents[prev.activeApp];
      const nextText = !current.text
        ? polished
        : polished.includes("\n")
          ? `${current.text}\n${polished}`
          : `${current.text} ${polished}`
              .replace(/\s+/g, " ")
              .replace(/\s+([.!?])/g, "$1");
      const nextRaw = current.raw ? `${current.raw} ${raw}` : raw;
      return {
        ...prev,
        documents: {
          ...prev.documents,
          [prev.activeApp]: { text: nextText, raw: nextRaw },
        },
      };
    });
  }, []);

  const writeToApp = useCallback(
    (app: AppTarget, text: string, mode: "replace" | "append" = "replace") => {
      const cleaned = text.trim();
      if (!cleaned) return;
      setState((prev) => {
        const current = prev.documents[app];
        const nextText =
          mode === "append" && current.text
            ? `${current.text}\n\n${cleaned}`
            : cleaned;
        const nextStyle =
          prev.settings.adaptStylePerApp && APP_META[app]
            ? APP_META[app].defaultStyle
            : prev.settings.style;
        return {
          ...prev,
          activeApp: app,
          settings: {
            ...prev.settings,
            style: nextStyle,
            syntaxAware: app === "cursor" ? true : prev.settings.syntaxAware,
          },
          documents: {
            ...prev.documents,
            [app]: { text: nextText, raw: cleaned },
          },
          wordCount:
            prev.wordCount + cleaned.split(/\s+/).filter(Boolean).length,
        };
      });
    },
    [],
  );

  const addDictionaryEntry = useCallback(
    (word: string, replacement?: string, shared?: boolean, learned?: boolean) => {
      const trimmed = word.trim();
      if (!trimmed) return;
      setState((prev) => {
        const exists = prev.dictionary.some(
          (entry) =>
            entry.word.toLowerCase() === trimmed.toLowerCase() &&
            (entry.replacement || "").toLowerCase() ===
              (replacement || "").trim().toLowerCase(),
        );
        if (exists) return prev;
        return {
          ...prev,
          dictionary: [
            {
              id: uid(),
              word: trimmed,
              replacement: replacement?.trim() || undefined,
              shared,
              learned,
            },
            ...prev.dictionary,
          ],
        };
      });
    },
    [],
  );

  const learnNameCorrection = useCallback((from: string, to: string) => {
    if (!from || !to || from.toLowerCase() === to.toLowerCase()) return;
    setState((prev) => {
      if (!prev.settings.autoLearnNames) return prev;
      const exists = prev.dictionary.some(
        (entry) =>
          entry.word.toLowerCase() === from.toLowerCase() ||
          (entry.replacement || "").toLowerCase() === to.toLowerCase(),
      );
      if (exists) {
        return {
          ...prev,
          dictionary: prev.dictionary.map((entry) =>
            entry.word.toLowerCase() === from.toLowerCase()
              ? { ...entry, replacement: to, learned: true }
              : entry,
          ),
        };
      }
      return {
        ...prev,
        dictionary: [
          {
            id: uid(),
            word: from,
            replacement: to,
            learned: true,
          },
          ...prev.dictionary,
        ],
      };
    });
  }, []);

  const removeDictionaryEntry = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      dictionary: prev.dictionary.filter((entry) => entry.id !== id),
    }));
  }, []);

  const addSnippet = useCallback(
    (cue: string, expansion: string, shared?: boolean) => {
      if (!cue.trim() || !expansion.trim()) return;
      setState((prev) => ({
        ...prev,
        snippets: [
          {
            id: uid(),
            cue: cue.trim(),
            expansion: expansion.trim(),
            shared,
          },
          ...prev.snippets,
        ],
      }));
    },
    [],
  );

  const removeSnippet = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      snippets: prev.snippets.filter((snippet) => snippet.id !== id),
    }));
  }, []);

  const updateSettings = useCallback((patch: Partial<FlowSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const setStyle = useCallback((style: WritingStyle) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, style, adaptStylePerApp: false },
    }));
  }, []);

  const bumpWordCount = useCallback((count: number) => {
    if (count <= 0) return;
    setState((prev) => ({ ...prev, wordCount: prev.wordCount + count }));
  }, []);

  const effectiveStyle = state.settings.style;

  const value = useMemo(
    () => ({
      ready,
      dictionary: state.dictionary,
      snippets: state.snippets,
      settings: state.settings,
      wordCount: state.wordCount,
      activeApp: state.activeApp,
      documents: state.documents,
      setActiveApp,
      setDocumentText,
      setDocumentRaw,
      appendToActiveApp,
      writeToApp,
      addDictionaryEntry,
      learnNameCorrection,
      removeDictionaryEntry,
      addSnippet,
      removeSnippet,
      updateSettings,
      setStyle,
      bumpWordCount,
      effectiveStyle,
    }),
    [
      ready,
      state,
      setActiveApp,
      setDocumentText,
      setDocumentRaw,
      appendToActiveApp,
      writeToApp,
      addDictionaryEntry,
      learnNameCorrection,
      removeDictionaryEntry,
      addSnippet,
      removeSnippet,
      updateSettings,
      setStyle,
      bumpWordCount,
      effectiveStyle,
    ],
  );

  return <FlowContext.Provider value={value}>{children}</FlowContext.Provider>;
}

export function useFlow() {
  const ctx = useContext(FlowContext);
  if (!ctx) throw new Error("useFlow must be used within FlowProvider");
  return ctx;
}
