import type { DictionaryEntry } from "./storage";

/** Common ASR misspellings → preferred spellings (lowercase keys). */
export const NAME_VARIANTS: Record<string, string> = {
  cheyene: "Cheyenne",
  cheyenne: "Cheyenne",
  shyenne: "Cheyenne",
  aditya: "Aditya",
  adithya: "Aditya",
  adithia: "Aditya",
  dillon: "Dillon",
  wispr: "Wispr",
  whisperflow: "Wispr Flow",
  supabase: "Supabase",
  superbase: "Supabase",
  vercel: "Vercel",
  versel: "Vercel",
  cloudflare: "Cloudflare",
  cloudflair: "Cloudflare",
};

/** Never rewrite these common words via fuzzy name matching. */
const STOP_WORDS = new Set(
  `
a an the and or but if to of in on for with about into over after before from by
as at be is are was were been being am do does did have has had having
i you he she it we they me him her us them my your his its our their
this that these those what when where why how who whom which
can could would should will shall may might must
not no yes ok okay just like so than then there here
write draft email mail message note notes document doc docs code team project
delay delays late later today tomorrow yesterday standup meeting call remind
polish clean fix please thanks thank hello hi hey
notion gmail whatsapp cursor google
`.split(/\s+/).filter(Boolean),
);

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i += 1) dp[i][0] = i;
  for (let j = 0; j <= n; j += 1) dp[0][j] = j;
  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost,
      );
    }
  }
  return dp[m][n];
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function extractContextNames(documentText: string): string[] {
  const matches = documentText.match(/\b[A-Z][a-z]{2,}(?:\s[A-Z][a-z]+)?\b/g) ?? [];
  return [...new Set(matches)];
}

/**
 * Spell uncommon names using dictionary + known variants + surrounding document context.
 * Avoids rewriting ordinary English words (e.g. email ↛ Gmail).
 */
export function spellNamesRight(
  text: string,
  dictionary: DictionaryEntry[],
  contextText = "",
): { text: string; hit: boolean; learned: Array<{ from: string; to: string }> } {
  let next = text;
  let hit = false;
  const learned: Array<{ from: string; to: string }> = [];
  const contextNames = extractContextNames(contextText);

  // 1) Explicit dictionary replacements only
  for (const entry of dictionary) {
    if (!entry.replacement || entry.replacement === entry.word) continue;
    const pattern = new RegExp(`\\b${escapeRegExp(entry.word)}\\b`, "gi");
    const replaced = next.replace(pattern, (match) => {
      if (match.toLowerCase() === entry.replacement!.toLowerCase()) return match;
      hit = true;
      learned.push({ from: match, to: entry.replacement! });
      return entry.replacement!;
    });
    next = replaced;
  }

  // 2) Known variant map (exact keys only)
  next = next.replace(/\b[A-Za-z][A-Za-z'-]+\b/g, (word) => {
    const key = word.toLowerCase();
    if (STOP_WORDS.has(key)) return word;
    const preferred = NAME_VARIANTS[key];
    if (preferred && preferred !== word) {
      hit = true;
      learned.push({ from: word, to: preferred });
      return preferred;
    }
    return word;
  });

  // 3) Fuzzy match only for likely proper nouns (capitalized) against context/dictionary names
  const candidates = [
    ...contextNames,
    ...dictionary.map((d) => d.replacement || d.word),
    ...Object.values(NAME_VARIANTS),
  ];
  const uniqueCandidates = [...new Set(candidates.filter(Boolean))];

  next = next.replace(/\b[A-Z][a-z][A-Za-z'-]{1,}\b/g, (word) => {
    const lower = word.toLowerCase();
    if (STOP_WORDS.has(lower)) return word;
    let best: string | null = null;
    let bestDist = 3;
    for (const candidate of uniqueCandidates) {
      const dist = levenshtein(lower, candidate.toLowerCase());
      const threshold = candidate.length <= 4 ? 1 : 2;
      if (
        dist > 0 &&
        dist <= threshold &&
        dist < bestDist &&
        Math.abs(candidate.length - word.length) <= 2
      ) {
        best = candidate;
        bestDist = dist;
      }
    }
    if (best && best.toLowerCase() !== lower) {
      hit = true;
      learned.push({ from: word, to: best });
      return best;
    }
    return word;
  });

  return { text: next, hit, learned };
}
