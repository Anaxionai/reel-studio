import React from "react";
import { useCurrentFrame } from "remotion";
import { BRAND_BLUE, GOLD, TONE } from "../looks";
import { FPS, type MascotMood, type MascotProp, type Word } from "../types";

/**
 * The AX Tutor character: a rounded "code" face (< > eyes, a mouth). Chosen design, 14 Dec 2026.
 * It floats, blinks, and opens its mouth on each spoken word, so a faceless video has a speaker.
 * To change the artwork, replace the <svg> body; keep the props and the three
 * animated values (bob, blink, open) so every scene that uses it keeps working.
 */
export const Mascot: React.FC<{ size?: number; words?: Word[]; dark?: boolean; mood?: MascotMood; holds?: MascotProp }> = ({ size = 360, words = [], dark = true, mood = "talk", holds }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const bob = Math.sin(frame / 14) * 10;
  const surprised = mood === "surprised";
  const thinking = mood === "thinking";
  // Thinking leans the head; surprise is read from wide eyes and a round mouth.
  const tilt = Math.sin(frame / 23) * 2.5 + (thinking ? 9 : 0);
  const blink = frame % 96 < 5 ? 0.12 : 1; // quick blink about every 3 seconds
  const word = words.find((w) => t >= w.start && t < w.end);
  // Mouth opens at the start of a word and closes toward its end.
  const open = word ? Math.sin(Math.min(1, (t - word.start) / Math.max(0.12, word.end - word.start)) * Math.PI) : 0;
  const face = dark ? "#0E1420" : "#FFFFFF";
  const ink = dark ? "#FFFFFF" : "#14161B";
  return (
    <div style={{ width: size, height: size, transform: `translateY(${bob}px) rotate(${tilt}deg)`, filter: `drop-shadow(0 30px 60px ${dark ? "rgba(30,185,254,0.35)" : "rgba(60,50,120,0.25)"})` }}>
      <svg viewBox="0 0 200 200" width={size} height={size} style={{ overflow: "visible" }}>
        <rect x="14" y="26" width="172" height="148" rx="44" fill={face} stroke={BRAND_BLUE} strokeWidth="6" />
        <rect x="88" y="6" width="24" height="22" rx="8" fill={BRAND_BLUE} />
        <g transform={`translate(${surprised ? -15 : 0} ${(surprised ? -22 : 0) + 100 - 100 * blink}) scale(${surprised ? 1.15 : 1} ${(surprised ? 1.15 : 1) * blink})`} stroke={ink} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <polyline points="78,72 56,90 78,108" />
          <polyline points="122,72 144,90 122,108" />
        </g>
        {surprised ? (
          <ellipse cx="100" cy="140" rx={12 + open * 3} ry={15 + open * 4} fill={BRAND_BLUE} />
        ) : thinking ? (
          <rect x="108" y="134" width="26" height="8" rx="4" fill={BRAND_BLUE} />
        ) : (
          <rect x={100 - 16 - open * 4} y={132 - open * 7} width={32 + open * 8} height={8 + open * 16} rx={4 + open * 6} fill={BRAND_BLUE} />
        )}
        {thinking ? [0, 1, 2].map((i) => (
          <circle key={i} cx={150 + i * 16} cy={14 - i * 4 + Math.sin(frame / 7 - i * 0.9) * 4} r={5 + i} fill={BRAND_BLUE} opacity={0.55 + 0.45 * Math.sin(frame / 7 - i * 0.9) ** 2} />
        )) : null}
        {holds ? (
          // The prop sits in a small hand at the lower right and lags the head's bob a little (overlapping action).
          <g transform={`translate(186 ${150 + Math.sin(frame / 14 - 0.9) * 5}) rotate(${Math.sin(frame / 19) * 6})`}>
            <circle cx="-14" cy="14" r="13" fill={face} stroke={BRAND_BLUE} strokeWidth="5" />
            {holds === "coin" ? (
              <>
                <circle cx="14" cy="-12" r="27" fill={GOLD} stroke="#B8862B" strokeWidth="4" />
                <text x="14" y="-1" textAnchor="middle" fontSize="32" fontWeight="800" fill="#7A5310">$</text>
              </>
            ) : (
              <path d="M0,0 L44,-34 A56,56 0 0 1 56,0 Z" transform="translate(-6 -6)" fill={TONE.lime} stroke="#0A0A0A" strokeWidth="2" />
            )}
          </g>
        ) : null}
      </svg>
    </div>
  );
};
