import type { Line, Word } from "./types";

/** Group words into caption lines of at most `maxChars`, breaking at sentence ends and long pauses. */
export function toLines(words: Word[], maxChars: number, maxWords = 99): Line[] {
  const lines: Line[] = [];
  let cur: Word[] = [];
  const flush = () => {
    if (cur.length) lines.push({ text: cur.map((w) => w.text).join(" "), start: cur[0].start, end: cur[cur.length - 1].end });
    cur = [];
  };
  for (const w of words) {
    const length = cur.reduce((n, x) => n + x.text.length + 1, 0);
    const pause = cur.length ? w.start - cur[cur.length - 1].end : 0;
    if (cur.length && (length + w.text.length > maxChars || cur.length >= maxWords || pause > 0.7)) flush();
    cur.push(w);
    if (/[.!?]$/.test(w.text)) flush();
  }
  flush();
  return lines;
}
