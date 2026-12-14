import type { Word } from "../../src/types";

/**
 * Word timings guessed from the text when the voice service gives none.
 * Each word gets time in proportion to its length, with extra after punctuation.
 * Good enough for synthetic voices; set "captions": "whisper" in a spec for exact timings.
 */
export function estimateWords(text: string, seconds: number): Word[] {
  const tokens = text.split(/\s+/).filter(Boolean);
  const weights = tokens.map((t) => t.replace(/[^\p{L}\p{N}]/gu, "").length + 2 + (/[.!?]$/.test(t) ? 5 : /[,;:]$/.test(t) ? 3 : 0));
  const total = weights.reduce((a, b) => a + b, 0);
  let t = 0;
  return tokens.map((text, i) => {
    const start = t;
    t += (weights[i] / total) * seconds;
    return { text, start, end: t };
  });
}
