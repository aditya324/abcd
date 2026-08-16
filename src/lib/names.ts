import type { DictionaryEntry } from "./storage";

/** Common ASR misspellings → preferred spellings */
export const NAME_VARIANTS: Record<string, string> = {
  cheyene: "Cheyenne",
  cheyenne: "Cheyenne",
  shyenne: "Cheyenne",
  aditya: "Aditya",
  adithya: "Aditya",
  adithia: "Aditya",
  dillon: "Dillon",
  dylan: "Dylan",
  wispr: "Wispr",
  whisper: "Wispr",
  supabase: "Supabase",
  superbase: "Supabase",
  vercel: "Vercel",
  versel: "Vercel",
  cloudflare: "Cloudflare",
  cloudflair: "Cloudflare",
  notion: "Notion",
  gmail: "Gmail",
  whatsapp: "WhatsApp",
  whats: "WhatsApp",
  cursor: "Cursor",
};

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

/** Extract likely proper names already present in the document for context. */
export function extractContextNames(documentText: string): string[] {
  const matches = documentText.match(/\b[A-Z][a-z]+(?:\s[A-Z][a-z]+)?\b/g) ?? [];
  return [...new Set(matches)];
}

/**
 * Spell uncommon names using dictionary + known variants + surrounding document context.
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

  // 1) Explicit dictionary replacements
  for (const entry of dictionary) {
    const preferred = entry.replacement || entry.word;
    const sources = [entry.word, entry.replacement].filter(Boolean) as string[];
    for (const source of sources) {
      if (!source) continue;
      const pattern = new RegExp(`\\b${escapeRegExp(source)}\\b`, "gi");
      const replaced = next.replace(pattern, (match) => {
        if (match === preferred) return match;
        hit = true;
        learned.push({ from: match, to: preferred });
        return preferred;
      });
      next = replaced;
    }
  }

  // 2) Known variant map
  next = next.replace(/\b[A-Za-z][A-Za-z'-]+\b/g, (word) => {
    const key = word.toLowerCase();
    const preferred = NAME_VARIANTS[key];
    if (preferred && preferred !== word) {
      hit = true;
      learned.push({ from: word, to: preferred });
      return preferred;
    }
    return word;
  });

  // 3) Fuzzy match against context names + dictionary preferred spellings
  const candidates = [
    ...contextNames,
    ...dictionary.map((d) => d.replacement || d.word),
    ...Object.values(NAME_VARIANTS),
  ];
  const uniqueCandidates = [...new Set(candidates.filter(Boolean))];

  next = next.replace(/\b[A-Za-z][A-Za-z'-]{2,}\b/g, (word) => {
    const lower = word.toLowerCase();
    let best: string | null = null;
    let bestDist = 3;
    for (const candidate of uniqueCandidates) {
      const dist = levenshtein(lower, candidate.toLowerCase());
      const threshold = candidate.length <= 4 ? 1 : 2;
      if (dist > 0 && dist <= threshold && dist < bestDist) {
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
