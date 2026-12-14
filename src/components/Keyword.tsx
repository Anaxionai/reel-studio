import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, toneColour } from "../looks";
import { easeIn, progress } from "../motion";
import { FPS, type Look, type Tone } from "../types";

type Props = { kicker?: string; keyword: string; tone: Tone; on: Look; from: number; until?: number; shadow?: boolean };

/** The house title: small kicker, then one big tight keyword. The keyword lands with a small overshoot. */
export const Keyword: React.FC<Props> = ({ kicker, keyword, tone, on, from, until, shadow }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < from || (until !== undefined && frame >= until)) return null;
  const local = frame - from;
  const kick = progress(frame, from, 8);
  const land = spring({ frame: local - 3, fps, config: { damping: 12, mass: 0.55, stiffness: 190 } });
  const out = until === undefined ? 0 : progress(frame, until - 6, 6, easeIn);
  const size = keyword.length <= 10 ? 132 : keyword.length <= 14 ? 108 : keyword.length <= 20 ? 84 : 66;
  const textShadow = shadow ? "0 6px 28px rgba(0,0,0,0.55)" : undefined;
  return (
    <div style={{ position: "absolute", left: 64, right: 64, top: 250, fontFamily: FONT, opacity: 1 - out, transform: `translateY(${-out * 20}px)` }}>
      {kicker ? (
        <div style={{ fontSize: 46, fontWeight: 700, color: on === "dark" ? "#fff" : "#14161B", opacity: kick, transform: `translateY(${(1 - kick) * 18}px)`, textShadow, marginBottom: 6 }}>{kicker}</div>
      ) : null}
      <div style={{ fontSize: size, fontWeight: 800, letterSpacing: -size * 0.055, lineHeight: 1.02, color: toneColour(tone, on), opacity: Math.min(1, land * 1.6), transform: `scale(${0.86 + land * 0.14})`, transformOrigin: "left center", textShadow }}>
        {keyword}
      </div>
    </div>
  );
};

export const toFrame = (seconds: number) => Math.round(seconds * FPS);
