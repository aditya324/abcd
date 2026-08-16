export type WritingStyle = "formal" | "casual" | "very-casual";

export type AppTarget =
  | "notion"
  | "gmail"
  | "docs"
  | "whatsapp"
  | "cursor";

export type DictionaryEntry = {
  id: string;
  word: string;
  replacement?: string;
  shared?: boolean;
  learned?: boolean;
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
  autoLearnNames: boolean;
  adaptStylePerApp: boolean;
};

export type AppDocument = {
  text: string;
  raw: string;
};

export type FlowState = {
  dictionary: DictionaryEntry[];
  snippets: Snippet[];
  settings: FlowSettings;
  wordCount: number;
  documents: Record<AppTarget, AppDocument>;
  activeApp: AppTarget;
};

const STORAGE_KEY = "wispr-flow-clone-v2";

export const APP_META: Record<
  AppTarget,
  { label: string; hint: string; defaultStyle: WritingStyle }
> = {
  notion: {
    label: "Notion",
    hint: "Docs & notes",
    defaultStyle: "casual",
  },
  gmail: {
    label: "Gmail",
    hint: "Email compose",
    defaultStyle: "formal",
  },
  docs: {
    label: "Google Docs",
    hint: "Long-form writing",
    defaultStyle: "formal",
  },
  whatsapp: {
    label: "WhatsApp",
    hint: "Messages",
    defaultStyle: "very-casual",
  },
  cursor: {
    label: "Cursor",
    hint: "Code editor",
    defaultStyle: "casual",
  },
};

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
  autoLearnNames: true,
  adaptStylePerApp: true,
};

export const defaultDictionary: DictionaryEntry[] = [
  { id: "1", word: "Cheyene", replacement: "Cheyenne" },
  { id: "2", word: "Wispr", replacement: "Wispr" },
  { id: "3", word: "Supabase" },
  { id: "4", word: "Vercel" },
  { id: "5", word: "Cloudflare", shared: true },
  { id: "6", word: "Adithya", replacement: "Aditya" },
  { id: "7", word: "Whatsapp", replacement: "WhatsApp" },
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

function emptyDocs(): Record<AppTarget, AppDocument> {
  return {
    notion: { text: "", raw: "" },
    gmail: { text: "", raw: "" },
    docs: { text: "", raw: "" },
    whatsapp: { text: "", raw: "" },
    cursor: { text: "", raw: "" },
  };
}

export function loadFlowState(): FlowState {
  const fallback: FlowState = {
    dictionary: defaultDictionary,
    snippets: defaultSnippets,
    settings: defaultSettings,
    wordCount: 0,
    documents: emptyDocs(),
    activeApp: "notion",
  };

  if (typeof window === "undefined") return fallback;

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<FlowState>;
    return {
      dictionary: parsed.dictionary ?? defaultDictionary,
      snippets: parsed.snippets ?? defaultSnippets,
      settings: { ...defaultSettings, ...parsed.settings },
      wordCount: parsed.wordCount ?? 0,
      documents: { ...emptyDocs(), ...parsed.documents },
      activeApp: parsed.activeApp ?? "notion",
    };
  } catch {
    return fallback;
  }
}

export function saveFlowState(state: FlowState) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function uid() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
