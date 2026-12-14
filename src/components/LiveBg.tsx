import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { progress } from "../motion";
import type { Look } from "../types";

/**
 * A background that is never a flat card: a grid that drifts, particles that rise slowly,
 * and one light sweep as the scene starts. Kept faint so it never competes with the content (staging).
 */
export const LiveBg: React.FC<{ look: Look }> = ({ look }) => {
  const frame = useCurrentFrame();
  const dark = look === "dark";
  const line = dark ? "rgba(255,255,255,0.055)" : "rgba(17,18,20,0.06)";
  const dot = dark ? "#1EB9FE" : "#1B44E0";
  const drift = (frame * 0.5) % 96;
  const sweep = progress(frame, 0, 22);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${line} 2px, transparent 2px), linear-gradient(90deg, ${line} 2px, transparent 2px)`,
          backgroundSize: "96px 96px",
          backgroundPosition: `${drift}px ${drift}px`,
          WebkitMaskImage: "radial-gradient(ellipse 75% 60% at 50% 42%, #000 30%, transparent 100%)",
          maskImage: "radial-gradient(ellipse 75% 60% at 50% 42%, #000 30%, transparent 100%)",
        }}
      />
      {Array.from({ length: 26 }, (_, i) => {
        const x = (i * 137.5) % 100;
        const y = 106 - ((i * 61.8 + frame * (0.05 + (i % 5) * 0.014)) % 112);
        const size = 5 + (i % 4) * 3;
        return <div key={i} style={{ position: "absolute", left: `${x}%`, top: `${y}%`, width: size, height: size, borderRadius: size, background: dot, opacity: 0.1 + 0.22 * Math.sin(frame / 19 + i) ** 2 }} />;
      })}
      <div style={{ position: "absolute", top: "-20%", height: "140%", width: "34%", left: `${-45 + sweep * 190}%`, background: `linear-gradient(90deg, transparent, ${dark ? "rgba(30,185,254,0.16)" : "rgba(27,68,224,0.10)"}, transparent)`, transform: "skewX(-18deg)", opacity: 1 - sweep * 0.6 }} />
    </AbsoluteFill>
  );
};
