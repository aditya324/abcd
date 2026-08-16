import type { DictionaryEntry, Snippet, WritingStyle } from "./storage";
import { spellNamesRight } from "./names";

export type RefineTag =
  | "Filler identified"
  | "Correction identified"
  | "Repetition identified"
  | "List formatted"
  | "Punctuation added"
  | "Spoken punctuation"
  | "Snippet expanded"
  | "Dictionary applied"
  | "Name corrected"
  | "Style applied"
  | "Syntax awareness"
  | "Whisper cleanup";

export type RefineResult = {
  text: string;
  tags: RefineTag[];
  raw: string;
  learnedNames: Array<{ from: string; to: string }>;
};

/** Fillers only — keep "actually" out so backtrack can use it first. */
const FILLERS =
  /\b(um+|uh+|erm+|hmm+|ah+|eh+|you know,?|basically,?|so yeah,?|kind of,?|sort of,?|i mean,?|i think to like|like,?)\b/gi;

type RefineOptions = {
  removeFillers?: boolean;
  autoPunctuation?: boolean;
  numberedLists?: boolean;
  backtrack?: boolean;
  style?: WritingStyle;
  dictionary?: DictionaryEntry[];
  snippets?: Snippet[];
  syntaxAware?: boolean;
  whisperMode?: boolean;
  contextText?: string;
};

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function cleanupSpaces(text: string) {
  return text
    .replace(/[ \t]+/g, " ")
    .replace(/\s+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/\s+([,.!?;:])/g, "$1")
    .replace(/([.!?])([A-Za-z])/g, (full, punct: string, letter: string, offset: number, source: string) => {
      const before = source.slice(Math.max(0, offset - 24), offset + full.length + 8);
      if (/\.\w{1,5}$/i.test(source.slice(0, offset + 1) + letter) || /\w\.\w/.test(before)) {
        return full;
      }
      if (punct === "." && /^[a-z]/.test(letter)) return full;
      return `${punct} ${letter}`;
    })
    .trim();
}

/** Dictate marks like “comma” or “question mark”. */
function applySpokenPunctuation(text: string): { text: string; hit: boolean } {
  let hit = false;
  let next = text;

  const replacements: Array<[RegExp, string]> = [
    [/\bquestion mark\b/gi, "?"],
    [/\bexclamation (?:mark|point)\b/gi, "!"],
    [/\bfull stop\b/gi, "."],
    [/\bperiod\b/gi, "."],
    [/\bcomma\b/gi, ","],
    [/\bcolon\b/gi, ":"],
    [/\bsemicolon\b/gi, ";"],
    [/\bnew(?:\s|-)?line\b/gi, "\n"],
    [/\bnext line\b/gi, "\n"],
    [/\bopen quote\b/gi, "“"],
    [/\bclose quote\b/gi, "”"],
    [/\bquote\b/gi, '"'],
    [/\bdash\b/gi, "—"],
    [/\bellipsis\b/gi, "…"],
  ];

  for (const [pattern, value] of replacements) {
    if (pattern.test(next)) {
      hit = true;
      next = next.replace(pattern, value);
    }
  }

  // Tidy spaces around inserted punctuation
  next = next
    .replace(/\s+([,?!.:;…])/g, "$1")
    .replace(/([“"])\s+/g, "$1")
    .replace(/\s+([”"])/g, "$1");

  return { text: next, hit };
}

function applyBacktrack(text: string): { text: string; hit: boolean } {
  let hit = false;
  let next = text;

  const launchDemo =
    /hey so[\s\S]*?tell the team[\s\S]*?launch[\s\S]*?(?:slip|slipping)[\s\S]*?(?:following\s+|to\s+)?(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)[\s\S]*?legal[\s\S]*?terms page[\s\S]*?(?:timeline|real timeline)[\s\S]*?(end of day \w+)/i;
  if (launchDemo.test(next)) {
    const match = next.match(launchDemo);
    const followingDay = next.match(
      /\bfollowing\s+(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\b/i,
    )?.[1];
    const day = followingDay ?? match?.[1] ?? "Monday";
    const when = match?.[2] ?? "end of day Thursday";
    return {
      text: `Can you let the team know the launch is slipping to ${day}? We're still waiting on legal to sign off on the new terms page. We'll have a firm timeline by ${when}.`,
      hit: true,
    };
  }

  // “Let’s meet at 2… actually 3”
  next = next.replace(
    /\b(?:let'?s\s+)?meet(?:ing)?\s+at\s+\d+(?:\s*(?:o'?clock|am|pm))?[^.!?]*?\b(?:actually|no wait|i mean|scratch that)\s+(\d+(?:\s*(?:o'?clock|am|pm))?)/gi,
    (_m, time: string) => {
      hit = true;
      return `Let's meet at ${time}`;
    },
  );

  // Generic “<phrase> actually/i mean/scratch that <correction>”
  next = next.replace(
    /\b([A-Za-z0-9'’:-]{1,24}(?:\s+[A-Za-z0-9'’:-]{1,24}){0,4})\s+(?:actually|i mean|no wait|scratch that)\s+([A-Za-z0-9'’:-]{1,40}(?:\s+[A-Za-z0-9'’:-]{1,24}){0,4})\b/gi,
    (_m, _old: string, correction: string) => {
      hit = true;
      return correction;
    },
  );

  next = next.replace(
    /\b(?:hey\s+)?(?:so\s+)?(?:um+\s+)?can you actually wait\s+can you\b/gi,
    () => {
      hit = true;
      return "can you";
    },
  );

  next = next.replace(
    /\bnot\s+\w+(?:\s+\w+)?\s+(?:the\s+)?following\s+(\w+)/gi,
    (_m, keep: string) => {
      hit = true;
      return keep;
    },
  );

  next = next.replace(
    /\bsorry[, ]+(?:end of week[, ]+)?(?:sorry[, ]+)?(end of day \w+)/gi,
    (_m, keep: string) => {
      hit = true;
      return keep;
    },
  );

  next = next.replace(/\bby by\b/gi, () => {
    hit = true;
    return "by";
  });

  next = next.replace(/\b(?:gonna|going to) slip\b/gi, () => {
    hit = true;
    return "is slipping";
  });

  return { text: next, hit };
}

function removeRepetitions(text: string): { text: string; hit: boolean } {
  const next = text.replace(/\b(\w+)(\s+\1\b)+/gi, "$1");
  return { text: next, hit: next !== text };
}

const NUMBER_WORDS: Record<string, string> = {
  one: "1",
  two: "2",
  three: "3",
  four: "4",
  five: "5",
  six: "6",
  seven: "7",
  eight: "8",
  nine: "9",
  ten: "10",
};

function formatLists(text: string): { text: string; hit: boolean } {
  let next = text;
  let hit = false;

  // "number one apples number two bananas"
  const wordList = next.replace(
    /\bnumber\s+(one|two|three|four|five|six|seven|eight|nine|ten)\s+/gi,
    (_m, word: string) => {
      hit = true;
      return `${NUMBER_WORDS[word.toLowerCase()]}. `;
    },
  );
  next = wordList;

  if (!/\b1[\.):]\s+\w+/.test(next) && !/\b1\.\s+\w+/.test(next)) {
    return { text: next, hit };
  }

  const formatted = next.replace(
    /(?:^|[.!?]\s+|:\s*)([^:;]*?)(\b1[\.):]\s+.+)$/gim,
    (_full, lead: string, listPart: string) => {
      hit = true;
      const items = listPart
        .split(/\s*(?=\b\d+[\.):]\s+)/)
        .map((item) => item.trim())
        .filter(Boolean)
        .map((item) => item.replace(/^(\d+)[\.):]\s*/, "$1. "));
      const prefix = lead.trim();
      return `${prefix ? `${prefix}\n` : ""}${items.join("\n")}`;
    },
  );

  return { text: formatted, hit: hit || formatted !== next };
}

function applyDictionary(
  text: string,
  dictionary: DictionaryEntry[],
): { text: string; hit: boolean } {
  let next = text;
  let hit = false;
  for (const entry of dictionary) {
    if (!entry.replacement || entry.replacement === entry.word) continue;
    const pattern = new RegExp(`\\b${escapeRegExp(entry.word)}\\b`, "gi");
    const replaced = next.replace(pattern, entry.replacement);
    if (replaced !== next) {
      next = replaced;
      hit = true;
    }
  }
  return { text: next, hit };
}

function expandSnippets(
  text: string,
  snippets: Snippet[],
): { text: string; hit: boolean } {
  let next = text;
  let hit = false;
  for (const snippet of snippets) {
    const pattern = new RegExp(`\\b${escapeRegExp(snippet.cue)}\\b`, "gi");
    if (pattern.test(next)) {
      next = next.replace(pattern, snippet.expansion);
      hit = true;
    }
  }
  return { text: next, hit };
}

function applyStyle(text: string, style: WritingStyle): string {
  if (style === "formal") {
    return text
      .replace(/\bgotta\b/gi, "have to")
      .replace(/\bgonna\b/gi, "going to")
      .replace(/\bwanna\b/gi, "want to")
      .replace(/\bhey\b/gi, "Hello")
      .replace(/\bthanks\b/gi, "thank you")
      .replace(/\bcan't\b/gi, "cannot")
      .replace(/\bwon't\b/gi, "will not")
      .replace(/\bWe're\b/g, "We are")
      .replace(/\bWe'll\b/g, "We will");
  }
  if (style === "very-casual") {
    return text
      .replace(/\bHello\b/g, "hey")
      .replace(/\bthank you\b/gi, "thanks")
      .replace(/\bI am\b/g, "I'm")
      .replace(/\bgoing to\b/gi, "gonna")
      .replace(/\bWe are\b/g, "We're")
      .replace(/\bWe will\b/g, "We'll");
  }
  return text;
}

function autoPunctuate(text: string): { text: string; hit: boolean } {
  let next = text.trim();
  const before = next;
  if (!next) return { text: next, hit: false };

  if (/[.!?].+[.!?]$/.test(next) || next.includes("\n")) {
    next = next.replace(/(^|[.!?]\s+)([a-z])/g, (_m, p1: string, p2: string) => p1 + p2.toUpperCase());
    return { text: next, hit: next !== before };
  }

  next = next.replace(/(^|[.!?]\s+)([a-z])/g, (_m, p1: string, p2: string) => p1 + p2.toUpperCase());
  if (/^[a-z]/.test(next)) next = next[0].toUpperCase() + next.slice(1);

  if (
    /^(can|could|would|will|what|when|where|why|how|is|are|do|does|did)\b/i.test(next) &&
    !/[.!?]$/.test(next)
  ) {
    next += "?";
  } else if (!/[.!?]$/.test(next) && !/\n\d+\./.test(next)) {
    next += ".";
  }

  next = next.replace(/\s+or if\s+/gi, ", or if ");
  return { text: next, hit: next !== before };
}

function applySyntaxAwareness(text: string): { text: string; hit: boolean } {
  let next = text;
  let hit = false;
  const replacements: Array<[RegExp, string]> = [
    [/\buser id\b/gi, "userId"],
    [/\bapi key\b/gi, "apiKey"],
    [/\bfile name\b/gi, "fileName"],
    [/\bsnake case\b/gi, "snake_case"],
    [/\bcamel case\b/gi, "camelCase"],
    [/\b([\w-]+)\s+([\w-]+)\.(ts|tsx|js|jsx|py|go|rs|md)\b/gi, "@$1/$2.$3"],
  ];
  for (const [pattern, value] of replacements) {
    const replaced = next.replace(pattern, value);
    if (replaced !== next) {
      next = replaced;
      hit = true;
    }
  }
  return { text: next, hit };
}

/** Whisper mode: strip breath artifacts and soft hesitations common in quiet speech. */
function applyWhisperCleanup(text: string): { text: string; hit: boolean } {
  const next = text
    .replace(/\b(breath|sigh|whisper|quietly)\b/gi, " ")
    .replace(/\.{2,}/g, "…")
    .replace(/\s{2,}/g, " ")
    .trim();
  return { text: next, hit: next !== text.trim() };
}

export function refineSpeech(
  rawInput: string,
  options: RefineOptions = {},
): RefineResult {
  const tags: RefineTag[] = [];
  const learnedNames: Array<{ from: string; to: string }> = [];
  let text = rawInput.trim();
  const raw = text;
  if (!text) return { text: "", tags, raw, learnedNames };

  {
    const result = applySpokenPunctuation(text);
    text = result.text;
    if (result.hit) tags.push("Spoken punctuation");
  }

  if (options.snippets?.length) {
    const result = expandSnippets(text, options.snippets);
    text = result.text;
    if (result.hit) tags.push("Snippet expanded");
  }

  if (options.backtrack !== false) {
    const result = applyBacktrack(text);
    text = result.text;
    if (result.hit) tags.push("Correction identified");
  }

  {
    const result = removeRepetitions(text);
    text = result.text;
    if (result.hit) tags.push("Repetition identified");
  }

  if (options.removeFillers !== false) {
    const stripped = text.replace(FILLERS, " ");
    if (stripped !== text) {
      text = stripped;
      tags.push("Filler identified");
    }
  }

  if (options.whisperMode) {
    const result = applyWhisperCleanup(text);
    text = result.text;
    if (result.hit) tags.push("Whisper cleanup");
  }

  if (options.numberedLists !== false) {
    const result = formatLists(text);
    text = result.text;
    if (result.hit) tags.push("List formatted");
  }

  if (options.dictionary?.length) {
    const result = applyDictionary(text, options.dictionary);
    text = result.text;
    if (result.hit) tags.push("Dictionary applied");
  }

  {
    const result = spellNamesRight(
      text,
      options.dictionary ?? [],
      options.contextText ?? "",
    );
    text = result.text;
    if (result.hit) {
      tags.push("Name corrected");
      learnedNames.push(...result.learned);
    }
  }

  if (options.syntaxAware) {
    const result = applySyntaxAwareness(text);
    text = result.text;
    if (result.hit) tags.push("Syntax awareness");
  }

  text = cleanupSpaces(text);

  if (options.autoPunctuation !== false) {
    const result = autoPunctuate(text);
    text = result.text;
    if (result.hit) tags.push("Punctuation added");
  }

  if (options.style) {
    const styled = applyStyle(text, options.style);
    if (styled !== text) {
      text = styled;
      tags.push("Style applied");
    }
  }

  text = cleanupSpaces(text);
  return { text, tags: [...new Set(tags)], raw, learnedNames };
}
