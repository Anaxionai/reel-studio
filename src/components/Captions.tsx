import React from "react";
import { useCurrentFrame } from "remotion";
import { FONT, LOOKS } from "../looks";
import { toLines } from "../lines";
import { progress } from "../motion";
import { FPS, type Line, type Look, type Theme, type Word } from "../types";

type Props = { words: Word[]; lines?: Line[]; mode: "plain" | "words"; on: Look; theme: Theme };

/** The line on screen at time t. A line stays up until the next starts, so captions do not flicker in pauses. */
const current = <T extends { start: number; end: number }>(items: T[], t: number, hold: number) =>
  items.findIndex((l, i) => t >= l.start - 0.05 && (i === items.length - 1 ? t <= l.end + hold : t < items[i + 1].start - 0.05));

/**
 * plain: small sentence captions, the house style (white on a dark box; dark text on light inserts).
 * words: big word-by-word captions with the spoken word in the accent colour, for faceless reels.
 */
export const Captions: React.FC<Props> = ({ words, lines, mode, on, theme }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;

  if (mode === "plain") {
    const all = lines ?? toLines(words, 34);
    const line = all[current(all, t, 0.3)];
    if (!line) return null;
    const pop = progress(frame, Math.round((line.start - 0.05) * FPS), 4);
    const light = on === "light";
    return (
      <div style={{ position: "absolute", left: 70, right: 70, bottom: 400, display: "flex", justifyContent: "center", opacity: pop, fontFamily: FONT }}>
        <span style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.32, textAlign: "center", color: light ? LOOKS.light.ink : "#fff", background: light ? "transparent" : "rgba(0,0,0,0.58)", padding: light ? 0 : "10px 22px", borderRadius: 14, boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>
          {line.text}
        </span>
      </div>
    );
  }

  const groups = toLines(words, 18, 3);
  const index = current(groups, t, 0.4);
  if (index === -1) return null;
  const group = words.filter((w) => w.start >= groups[index].start - 0.001 && w.end <= groups[index].end + 0.001);
  const pop = progress(frame, Math.round((groups[index].start - 0.05) * FPS), 4);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, bottom: 380, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: "0 20px", transform: `scale(${0.94 + pop * 0.06})`, opacity: 0.4 + pop * 0.6, fontFamily: FONT }}>
      {group.map((w, i) => {
        const active = t >= w.start && t < w.end;
        return (
          <span key={i} style={{ fontSize: 68, fontWeight: 800, letterSpacing: -1, color: active ? theme.accent : on === "light" ? LOOKS.light.ink : theme.text, textShadow: on === "light" ? undefined : "0 4px 24px rgba(0,0,0,0.85), 0 0 2px rgba(0,0,0,0.9)", transform: `scale(${active ? 1.08 : 1})`, display: "inline-block" }}>
            {w.text}
          </span>
        );
      })}
    </div>
  );
};
