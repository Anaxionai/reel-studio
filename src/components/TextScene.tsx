import React from "react";
import { AbsoluteFill, spring, useVideoConfig } from "remotion";
import { ENTER, STAGGER, progress, useEnterExit } from "../motion";
import type { ResolvedScene, TextSceneSpec, Theme } from "../types";
import { Mascot } from "./Mascot";

type Props = { scene: ResolvedScene & TextSceneSpec; theme: Theme; frames: number; isLast: boolean };

const sizeFor = (text: string) => (text.length < 28 ? 132 : text.length < 60 ? 104 : 80);

/** "*word*" marks an accent word. */
const parse = (text: string) => {
  let accent = false;
  return text.split(/\s+/).filter(Boolean).map((raw) => {
    const opens = raw.startsWith("*");
    const closes = /\*[.,!?:;]*$/.test(raw);
    const on = accent || opens;
    accent = on && !closes;
    return { text: raw.replace(/\*/g, ""), accent: on };
  });
};

export const TextScene: React.FC<Props> = ({ scene, theme, frames, isLast }) => {
  const { fps } = useVideoConfig();
  const { frame, exit } = useEnterExit(frames, !isLast);
  const words = parse(scene.text);
  // The hook gets a small overshoot to grab attention; other scenes settle without bounce.
  const pop = scene.type === "hook" ? spring({ frame, fps, config: { damping: 11, mass: 0.6 }, from: 0.9, to: 1 }) : 1;
  const subIn = progress(frame, words.length * STAGGER + 6, ENTER);

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        padding: "0 90px 260px",
        opacity: 1 - exit,
        transform: `translateY(${-exit * 40}px) scale(${pop})`,
      }}
    >
      {scene.mascot ? <div style={{ marginBottom: 56 }}><Mascot size={300} words={scene.words} mood={scene.mascotMood} pose={scene.mascotPose} /></div> : null}
      {scene.type === "cta" ? (
        <div style={{ width: 120, height: 10, borderRadius: 5, background: theme.accent, marginBottom: 48, transform: `scaleX(${progress(frame, 0, ENTER)})`, transformOrigin: "left" }} />
      ) : null}
      <div style={{ fontSize: sizeFor(scene.text), fontWeight: 800, lineHeight: 1.08, letterSpacing: -2, display: "flex", flexWrap: "wrap", gap: "0 0.26em" }}>
        {words.map((w, i) => {
          const p = progress(frame, i * STAGGER, ENTER);
          return (
            <span key={i} style={{ color: w.accent ? theme.accent : theme.text, opacity: p, transform: `translateY(${(1 - p) * 44}px)`, display: "inline-block" }}>
              {w.text}
            </span>
          );
        })}
      </div>
      {scene.sub ? (
        <div style={{ marginTop: 44, fontSize: 48, fontWeight: 500, lineHeight: 1.3, color: theme.muted, opacity: subIn, transform: `translateY(${(1 - subIn) * 24}px)` }}>
          {scene.sub}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
