export type WritingStyle = "formal" | "casual" | "very-casual";

export type DictionaryEntry = {
  id: string;
  word: string;
  replacement?: string;
  shared?: boolean;
};

export type Snippet = {
  id: string;
  cue: string;
  expansion: string;
  shared?: boolean;
};

export type FlowSettings = {
  style: WritingStyle;
  language: string;
  whisperMode: boolean;
  removeFillers: boolean;
  autoPunctuation: boolean;
  numberedLists: boolean;
  backtrack: boolean;
  syntaxAware: boolean;
  privacyMode: boolean;
};

export type FlowState = {
  dictionary: DictionaryEntry[];
  snippets: Snippet[];
  settings: FlowSettings;
  wordCount: number;
};

const STORAGE_KEY = "wispr-flow-clone-v1";

export const defaultSettings: FlowSettings = {
  style: "casual",
  language: "en-US",
  whisperMode: false,
  removeFillers: true,
  autoPunctuation: true,
  numberedLists: true,
  backtrack: true,
  syntaxAware: true,
  privacyMode: true,
};

export const defaultDictionary: DictionaryEntry[] = [
  { id: "1", word: "Cheyene", replacement: "Cheyenne" },
  { id: "2", word: "Wispr", replacement: "Wispr" },
  { id: "3", word: "Supabase" },
  { id: "4", word: "Vercel" },
  { id: "5", word: "Cloudflare", shared: true },
];

export const defaultSnippets: Snippet[] = [
  {
    id: "1",
    cue: "my calendar",
    expansion: "https://cal.com/you/30min",
  },
  {
    id: "2",
    cue: "my linkedin",
    expansion: "https://www.linkedin.com/in/your-profile/",
  },
  {
    id: "3",
    cue: "support reply",
    expansion:
      "Thanks for reaching out — I’ve looked into this and here’s what I found.",
    shared: true,
  },
];

export function loadFlowState(): FlowState {
  if (typeof window === "undefined") {
    return {
      dictionary: defaultDictionary,
      snippets: defaultSnippets,
      settings: defaultSettings,
      wordCount: 0,
    };
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        dictionary: defaultDictionary,
        snippets: defaultSnippets,
        settings: defaultSettings,
        wordCount: 0,
      };
    }
    const parsed = JSON.parse(raw) as Partial<FlowState>;
    return {
      dictionary: parsed.dictionary ?? defaultDictionary,
      snippets: parsed.snippets ?? defaultSnippets,
      settings: { ...defaultSettings, ...parsed.settings },
      wordCount: parsed.wordCount ?? 0,
    };
  } catch {
    return {
      dictionary: defaultDictionary,
      snippets: defaultSnippets,
      settings: defaultSettings,
      wordCount: 0,
    };
  }
}

export function saveFlowState(state: FlowState) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function uid() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
