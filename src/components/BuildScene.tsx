import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FONT, KEYWORD_FONT, LOOKS, TONE, toneColour } from "../looks";
import { easeInOut, progress } from "../motion";
import type { BuildSceneSpec, ResolvedScene } from "../types";
import { LogoBug } from "./Brand";
import { toFrame } from "./Keyword";
import { Backdrop } from "./Backdrop";

const HERO = { x: 540, y: 800, size: 380 };
const SHELF_Y = 1210;
const SHELF_SIZE = 150;
const SHELF_GAP = 34;

/**
 * One stage that builds up. Each step lands large in the middle; when the next one arrives the old one
 * shrinks onto a shelf below and stays there, so the viewer watches the list grow instead of seeing
 * separate cards. `finale` slams a line across the stage at the end.
 */
export const BuildScene: React.FC<{ scene: ResolvedScene & BuildSceneSpec }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const look = scene.look ?? "dark";
  const pal = LOOKS[look];
  const n = scene.steps.length;
  const starts = scene.steps.map((s) => toFrame(s.at));
  const finaleAt = scene.finale ? toFrame(scene.finale.at) : undefined;
  const current = starts.reduce((last, at, i) => (frame >= at ? i : last), -1);
  const shelfWidth = n * SHELF_SIZE + (n - 1) * SHELF_GAP;
  const slotX = (i: number) => 540 - shelfWidth / 2 + SHELF_SIZE / 2 + i * (SHELF_SIZE + SHELF_GAP);
  const label = current >= 0 ? scene.steps[current].label : undefined;
  const accent = toneColour("lime", look);
  return (
    <AbsoluteFill style={{ background: pal.background, fontFamily: FONT }}>
      <Backdrop backdrop={scene.backdrop} look={look} live />
      <LogoBug on={look} />
      <div style={{ position: "absolute", left: 64, right: 64, top: 300 }}>
        {scene.kicker ? <div style={{ fontSize: 48, fontWeight: 500, color: pal.ink }}>{scene.kicker}</div> : null}
        {/* The label cuts on with each step, like the keyword. */}
        {label ? <div style={{ fontFamily: KEYWORD_FONT, fontSize: 130, fontWeight: 800, letterSpacing: -7, lineHeight: 1, color: accent }}>{label}</div> : null}
      </div>
      {scene.steps.map((step, i) => {
        if (frame < starts[i]) return null;
        // Leaves the hero spot when the next step (or the finale, for the last one) arrives.
        const leaveAt = starts[i + 1] ?? finaleAt;
        const land = progress(frame, starts[i], 7);
        const away = leaveAt === undefined ? 0 : progress(frame, leaveAt - 2, 12, easeInOut);
        const x = interpolate(away, [0, 1], [HERO.x, slotX(i)]);
        const y = interpolate(away, [0, 1], [HERO.y, SHELF_Y]);
        const size = interpolate(away, [0, 1], [HERO.size, SHELF_SIZE]) * (1.35 - 0.35 * land);
        return (
          <div key={i} style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: size * 0.24, background: pal.card, border: `2px solid ${pal.cardBorder}`, boxShadow: pal.cardShadow, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {step.logo ? (
              <Img src={staticFile(`logos/${step.logo}.svg`)} style={{ width: "56%", height: "56%", objectFit: "contain", filter: look === "light" ? "invert(1)" : undefined }} />
            ) : (
              <span style={{ fontFamily: KEYWORD_FONT, fontWeight: 800, fontSize: size * 0.2, color: pal.ink, textAlign: "center", padding: "0 6%" }}>{step.text}</span>
            )}
            {step.logo && step.text ? <div style={{ position: "absolute", top: "104%", left: -200, right: -200, textAlign: "center", fontSize: 62, fontWeight: 800, letterSpacing: -2, color: pal.ink, opacity: 1 - away * 2 }}>{step.text}</div> : null}
            {step.tag ? <div style={{ position: "absolute", right: -size * 0.1, top: -size * 0.1, padding: `${size * 0.03}px ${size * 0.08}px`, borderRadius: 999, background: accent, color: "#0A0A0A", fontFamily: KEYWORD_FONT, fontWeight: 800, fontSize: Math.max(34, size * 0.17) }}>{step.tag}</div> : null}
          </div>
        );
      })}
      {scene.finale && finaleAt !== undefined && frame >= finaleAt ? (
        <div style={{ position: "absolute", left: 64, right: 64, top: 640, textAlign: "center", fontFamily: KEYWORD_FONT, fontWeight: 800, fontSize: Math.min(230, 1540 / Math.max(4, scene.finale.text.length)), letterSpacing: -6, lineHeight: 1, color: scene.finale.tone ? toneColour(scene.finale.tone, look) : TONE.white, transform: `scale(${1.5 - 0.5 * progress(frame, finaleAt, 6)})` }}>
          {scene.finale.text}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
