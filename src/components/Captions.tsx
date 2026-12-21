import React from "react";
import { useCurrentFrame } from "remotion";
import { FONT, LOOKS, TONE } from "../looks";
import { toLines } from "../lines";
import { progress } from "../motion";
import { FPS, type CaptionStyle, type Line, type Look, type Theme, type Word } from "../types";

type Props = { words: Word[]; lines?: Line[]; mode: "plain" | "words"; look?: CaptionStyle; on: Look; theme: Theme };

/** The line on screen at time t. A line stays up until the next starts, so captions do not flicker in pauses. */
const current = <T extends { start: number; end: number }>(items: T[], t: number, hold: number) =>
  items.findIndex((l, i) => t >= l.start - 0.05 && (i === items.length - 1 ? t <= l.end + hold : t < items[i + 1].start - 0.05));

const OUTLINE = "0 0 3px #000, 3px 3px 0 #000, -3px 3px 0 #000, 3px -3px 0 #000, -3px -3px 0 #000, 0 5px 0 #000";

/** How one word is drawn in each word-by-word look. `said` is true for words already spoken. */
const wordStyle = (look: CaptionStyle, active: boolean, said: boolean, light: boolean, theme: Theme): React.CSSProperties => {
  switch (look) {
    case "pill":
      // Every word sits in its own chip; the spoken one fills with lime. Reads over busy 3D and footage.
      return { fontSize: 54, fontWeight: 800, padding: "6px 18px", borderRadius: 14, margin: "6px 0", color: active ? "#0A0A0A" : said ? "#FFFFFF" : "rgba(255,255,255,0.62)", background: active ? TONE.lime : "rgba(8,12,22,0.78)", border: `2px solid ${active ? TONE.lime : "rgba(255,255,255,0.16)"}`, transform: `scale(${active ? 1.06 : 1})` };
    case "box":
      // Light running text; the spoken word gets a selection box with corner handles, like a design tool.
      return { fontSize: 62, fontWeight: active ? 800 : 500, padding: "2px 12px", margin: "4px 0", color: light ? LOOKS.light.ink : active ? "#FFFFFF" : "rgba(255,255,255,0.78)", background: active ? "rgba(30,185,254,0.2)" : "transparent", outline: active ? "3px solid #1EB9FE" : "3px solid transparent", borderRadius: 4, textShadow: light ? undefined : "0 4px 24px rgba(0,0,0,0.85)" };
    case "bold":
      // Heavy capitals with a black outline; the spoken word turns lime. Cartoon and meme energy.
      return { fontSize: 72, fontWeight: 800, textTransform: "uppercase", letterSpacing: -1, color: active ? TONE.lime : "#FFFFFF", textShadow: OUTLINE, transform: `scale(${active ? 1.1 : 1}) rotate(${active ? -2 : 0}deg)` };
    default:
      return { fontSize: 68, fontWeight: 800, letterSpacing: -1, color: active ? theme.accent : light ? LOOKS.light.ink : theme.text, textShadow: light ? undefined : "0 4px 24px rgba(0,0,0,0.85), 0 0 2px rgba(0,0,0,0.9)", transform: `scale(${active ? 1.08 : 1})` };
  }
};

/**
 * plain: small sentence captions, the house style (white on a dark box; dark text on light inserts).
 * words: big word-by-word captions for faceless reels. `look` picks how the words are drawn:
 * house (accent colour on the spoken word), pill, box or bold.
 */
export const Captions: React.FC<Props> = ({ words, lines, mode, look = "house", on, theme }) => {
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

  const groups = toLines(words, look === "pill" ? 16 : 18, 3);
  const index = current(groups, t, 0.4);
  if (index === -1) return null;
  const group = words.filter((w) => w.start >= groups[index].start - 0.001 && w.end <= groups[index].end + 0.001);
  const pop = progress(frame, Math.round((groups[index].start - 0.05) * FPS), 4);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, bottom: 380, display: "flex", justifyContent: "center", alignItems: "center", flexWrap: "wrap", gap: look === "pill" ? "0 10px" : "0 20px", transform: `scale(${0.94 + pop * 0.06})`, opacity: 0.4 + pop * 0.6, fontFamily: FONT }}>
      {group.map((w, i) => (
        <span key={i} style={{ display: "inline-block", ...wordStyle(look, t >= w.start && t < w.end, t >= w.end, on === "light", theme) }}>
          {w.text}
        </span>
      ))}
    </div>
  );
};
