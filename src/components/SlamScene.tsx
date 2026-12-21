import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { KEYWORD_FONT, LOOKS, toneColour } from "../looks";
import { easeInOut, progress } from "../motion";
import type { ResolvedScene, SlamSceneSpec } from "../types";
import { LogoBug } from "./Brand";
import { toFrame } from "./Keyword";
import { Backdrop } from "./Backdrop";

const FIT = 1540; // font size x characters that fills the 952 px text width in Inter Tight 800

/**
 * Full-screen kinetic words: each beat slams in large (starts oversized, lands in 6 frames, a short shake
 * as follow-through), and earlier beats dim so the newest line is always the one being read.
 */
export const SlamScene: React.FC<{ scene: ResolvedScene & SlamSceneSpec }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const look = scene.look ?? "dark";
  const pal = LOOKS[look];
  const starts = scene.beats.map((b) => toFrame(b.at));
  const current = starts.reduce((last, at, i) => (frame >= at ? i : last), -1);
  const swap = scene.mode === "swap";
  return (
    <AbsoluteFill style={{ background: pal.background }}>
      <Backdrop backdrop={scene.backdrop} look={look} live />
      <LogoBug on={look} />
      <div style={{ position: "absolute", left: 64, right: 64, top: 300, bottom: 560, display: "flex", flexDirection: "column", justifyContent: "center", gap: 14 }}>
        {scene.beats.map((b, i) => {
          if (swap && i !== current) return null;
          const at = starts[i];
          const land = progress(frame, at, 6);
          const shake = Math.sin((frame - at) * 2.4) * 9 * (1 - progress(frame, at + 2, 9));
          const next = starts[i + 1];
          const dim = !swap && next !== undefined ? progress(frame, next, 6, easeInOut) : 0;
          const size = Math.min(250, FIT / Math.max(4, b.text.length));
          return (
            <div key={i} style={{ fontFamily: KEYWORD_FONT, fontWeight: 800, fontSize: size, lineHeight: 0.98, letterSpacing: -size * 0.055, whiteSpace: "nowrap", color: toneColour(b.tone ?? "white", look), visibility: frame >= at ? "visible" : "hidden", opacity: 1 - dim * 0.65, transform: `translateX(${frame >= at ? shake : 0}px) scale(${1.55 - 0.55 * land})`, transformOrigin: "0% 50%" }}>
              {b.text}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
