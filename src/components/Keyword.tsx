import React from "react";
import { useCurrentFrame } from "remotion";
import { FONT, KEYWORD_FONT, toneColour } from "../looks";
import { easeIn, progress } from "../motion";
import { FPS, type Look, type Tone } from "../types";

type Props = { kicker?: string; keyword: string; tail?: string; tone: Tone; on: Look; from: number; until?: number; shadow?: boolean };

const WORD_GAP = 4; // frames between lead words
const WORD_FADE = 4;

/** Small words that appear one by one, each fading in over 4 frames. */
const Words: React.FC<{ text: string; start: number; style: React.CSSProperties }> = ({ text, start, style }) => {
  const frame = useCurrentFrame();
  return (
    <div style={style}>
      {text.split(/\s+/).map((w, i) => (
        <span key={i} style={{ opacity: progress(frame, start + i * WORD_GAP, WORD_FADE), marginRight: "0.28em" }}>{w}</span>
      ))}
    </div>
  );
};

/**
 * The house title block (reads as a Z): small lead line, the big keyword, small tail right-aligned.
 * House rule: the keyword CUTS ON in a single frame, with no animation. The punch is the hard appearance.
 */
export const Keyword: React.FC<Props> = ({ kicker, keyword, tail, tone, on, from, until, shadow }) => {
  const frame = useCurrentFrame();
  if (frame < from || (until !== undefined && frame >= until)) return null;
  const leadWords = kicker ? kicker.split(/\s+/).length : 0;
  const keywordAt = from + leadWords * WORD_GAP;
  const out = until === undefined ? 0 : progress(frame, until - 5, 5, easeIn);
  const size = keyword.length <= 10 ? 150 : keyword.length <= 14 ? 120 : keyword.length <= 20 ? 92 : 70;
  const textShadow = shadow ? "0 6px 28px rgba(0,0,0,0.55)" : undefined;
  const small: React.CSSProperties = { fontFamily: FONT, fontSize: 48, fontWeight: 500, color: on === "dark" ? "#fff" : "#111214", textShadow };
  return (
    <div style={{ position: "absolute", left: 64, right: 64, top: 300, opacity: 1 - out }}>
      {kicker ? <Words text={kicker} start={from} style={{ ...small, marginBottom: 4 }} /> : null}
      <div style={{ fontFamily: KEYWORD_FONT, fontSize: size, fontWeight: 800, letterSpacing: -size * 0.055, lineHeight: 1.0, color: toneColour(tone, on), visibility: frame >= keywordAt ? "visible" : "hidden", textShadow }}>
        {keyword}
      </div>
      {tail ? <Words text={tail} start={keywordAt + 6} style={{ ...small, textAlign: "right", marginTop: 8 }} /> : null}
    </div>
  );
};

export const toFrame = (seconds: number) => Math.round(seconds * FPS);
