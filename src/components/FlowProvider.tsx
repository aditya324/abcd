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
  loadFlowState,
  saveFlowState,
  uid,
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
  addDictionaryEntry: (word: string, replacement?: string, shared?: boolean) => void;
  removeDictionaryEntry: (id: string) => void;
  addSnippet: (cue: string, expansion: string, shared?: boolean) => void;
  removeSnippet: (id: string) => void;
  updateSettings: (patch: Partial<FlowSettings>) => void;
  setStyle: (style: WritingStyle) => void;
  bumpWordCount: (count: number) => void;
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

  const addDictionaryEntry = useCallback(
    (word: string, replacement?: string, shared?: boolean) => {
      const trimmed = word.trim();
      if (!trimmed) return;
      setState((prev) => ({
        ...prev,
        dictionary: [
          {
            id: uid(),
            word: trimmed,
            replacement: replacement?.trim() || undefined,
            shared,
          },
          ...prev.dictionary,
        ],
      }));
    },
    [],
  );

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
      settings: { ...prev.settings, style },
    }));
  }, []);

  const bumpWordCount = useCallback((count: number) => {
    if (count <= 0) return;
    setState((prev) => ({ ...prev, wordCount: prev.wordCount + count }));
  }, []);

  const value = useMemo(
    () => ({
      ready,
      dictionary: state.dictionary,
      snippets: state.snippets,
      settings: state.settings,
      wordCount: state.wordCount,
      addDictionaryEntry,
      removeDictionaryEntry,
      addSnippet,
      removeSnippet,
      updateSettings,
      setStyle,
      bumpWordCount,
    }),
    [
      ready,
      state,
      addDictionaryEntry,
      removeDictionaryEntry,
      addSnippet,
      removeSnippet,
      updateSettings,
      setStyle,
      bumpWordCount,
    ],
  );

  return <FlowContext.Provider value={value}>{children}</FlowContext.Provider>;
}

export function useFlow() {
  const ctx = useContext(FlowContext);
  if (!ctx) throw new Error("useFlow must be used within FlowProvider");
  return ctx;
}
