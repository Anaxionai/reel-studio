import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { LOGO_SVG } from "../logo";
import { BRAND_BLUE, FONT, LOOKS } from "../looks";
import { progress } from "../motion";
import type { Brand, Look } from "../types";

/** Official wordmark. `color` sets the ANAXION letters; "AI" stays brand blue. */
const MONO_LOGO = LOGO_SVG.replaceAll('fill="#1EB9FE"', 'fill="currentColor"');
const Wordmark: React.FC<{ width: number; color: string; mono?: boolean }> = ({ width, color, mono }) => (
  <div style={{ color, width, lineHeight: 0 }} dangerouslySetInnerHTML={{ __html: mono ? MONO_LOGO : LOGO_SVG }} />
);

/**
 * Watermark in every scene: about 270 px wide, top right (right edge near x 990, y about 196).
 * Solid white on footage and dark scenes, solid dark on light ones. The cyan "AI" is for the end card only.
 */
export const LogoBug: React.FC<{ on: Look }> = ({ on }) => (
  <div style={{ position: "absolute", top: 183, right: 90 }}>
    <Wordmark width={270} color={on === "dark" ? "#FFFFFF" : LOOKS.light.ink} mono />
  </div>
);

/** Closing card: logo, tagline (last sentence in brand blue), phone pill. */
export const EndCard: React.FC<{ brand: Brand }> = ({ brand }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const logo = spring({ frame, fps, config: { damping: 16, mass: 0.7 } });
  const sentences = brand.tagline.split(/(?<=[.!?])\s+/).filter(Boolean);
  const pill = progress(frame, 16, 10);
  return (
    <AbsoluteFill style={{ background: LOOKS.dark.background, alignItems: "center", justifyContent: "center", fontFamily: FONT, color: "#fff" }}>
      <div style={{ opacity: logo, transform: `scale(${0.92 + logo * 0.08})` }}>
        <Wordmark width={620} color="#FFFFFF" />
      </div>
      <div style={{ width: 110, height: 6, borderRadius: 3, background: BRAND_BLUE, margin: "44px 0 70px", transform: `scaleX(${progress(frame, 4, 10)})` }} />
      <div style={{ fontSize: 84, fontWeight: 800, letterSpacing: -3, lineHeight: 1.12, textAlign: "center" }}>
        {sentences.map((s, i) => {
          const p = progress(frame, 6 + i * 5, 10);
          return (
            <div key={i} style={{ color: i === sentences.length - 1 && sentences.length > 1 ? BRAND_BLUE : "#fff", opacity: p, transform: `translateY(${(1 - p) * 36}px)` }}>
              {s}
            </div>
          );
        })}
      </div>
      {brand.phone ? (
        <div style={{ marginTop: 90, padding: "26px 54px", borderRadius: 60, background: "rgba(255,255,255,0.08)", border: "2px solid rgba(255,255,255,0.12)", fontSize: 54, fontWeight: 700, opacity: pill, transform: `translateY(${(1 - pill) * 30}px)` }}>
          {brand.phone}
        </div>
      ) : null}
      {brand.site ? <div style={{ marginTop: 34, fontSize: 40, fontWeight: 500, color: LOOKS.dark.muted, opacity: pill }}>{brand.site}</div> : null}
    </AbsoluteFill>
  );
};
