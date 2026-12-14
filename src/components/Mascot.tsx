import React from "react";
import { useCurrentFrame } from "remotion";
import { BRAND_BLUE } from "../looks";
import { FPS, type Word } from "../types";

/**
 * The AX Tutor character: a rounded "code" face (< > eyes, a mouth). Chosen design, 14 Dec 2026.
 * It floats, blinks, and opens its mouth on each spoken word, so a faceless video has a speaker.
 * To change the artwork, replace the <svg> body; keep the props and the three
 * animated values (bob, blink, open) so every scene that uses it keeps working.
 */
export const Mascot: React.FC<{ size?: number; words?: Word[]; dark?: boolean }> = ({ size = 360, words = [], dark = true }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const bob = Math.sin(frame / 14) * 10;
  const tilt = Math.sin(frame / 23) * 2.5;
  const blink = frame % 96 < 5 ? 0.12 : 1; // quick blink about every 3 seconds
  const word = words.find((w) => t >= w.start && t < w.end);
  // Mouth opens at the start of a word and closes toward its end.
  const open = word ? Math.sin(Math.min(1, (t - word.start) / Math.max(0.12, word.end - word.start)) * Math.PI) : 0;
  const face = dark ? "#0E1420" : "#FFFFFF";
  const ink = dark ? "#FFFFFF" : "#14161B";
  return (
    <div style={{ width: size, height: size, transform: `translateY(${bob}px) rotate(${tilt}deg)`, filter: `drop-shadow(0 30px 60px ${dark ? "rgba(30,185,254,0.35)" : "rgba(60,50,120,0.25)"})` }}>
      <svg viewBox="0 0 200 200" width={size} height={size}>
        <rect x="14" y="26" width="172" height="148" rx="44" fill={face} stroke={BRAND_BLUE} strokeWidth="6" />
        <rect x="88" y="6" width="24" height="22" rx="8" fill={BRAND_BLUE} />
        <g transform={`translate(0 ${100 - 100 * blink}) scale(1 ${blink})`} stroke={ink} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <polyline points="78,72 56,90 78,108" />
          <polyline points="122,72 144,90 122,108" />
        </g>
        <rect x={100 - 16 - open * 4} y={132 - open * 7} width={32 + open * 8} height={8 + open * 16} rx={4 + open * 6} fill={BRAND_BLUE} />
      </svg>
    </div>
  );
};
