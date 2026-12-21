import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { FONT, MONO, TONE } from "../looks";
import { EXIT, easeIn, progress } from "../motion";
import { FPS, type Part } from "../types";

type Tag = Extract<Part, { part: "tag" }>;
const back = Easing.out(Easing.back(1.7));

/**
 * 2D labels pinned to a spot on the frame, for pointing at things in a 3D film or in footage:
 * a dot on the spot, a short leader line, and a chip with the text. Each pops on, and shrinks away if it has a `for`.
 */
export const Tags: React.FC<{ tags: Tag[] }> = ({ tags }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      {tags.map((tag, i) => {
        const from = Math.round((tag.at ?? 0) * FPS);
        const until = tag.for ? from + Math.round(tag.for * FPS) : Infinity;
        if (frame < from || frame >= until) return null;
        const pop = progress(frame, from, 10, back) * (tag.for ? 1 - progress(frame, until - EXIT, EXIT, easeIn) : 1);
        const line = progress(frame, from, 8);
        const colour = TONE[tag.tone ?? "lime"];
        const up = (tag.side ?? "up") === "up";
        const reach = 86;
        return (
          <div key={i} style={{ position: "absolute", left: tag.x, top: tag.y }}>
            <div style={{ position: "absolute", left: -9, top: -9, width: 18, height: 18, borderRadius: "50%", background: colour, boxShadow: `0 0 0 ${6 + 4 * Math.sin((frame - from) / 6)}px ${colour}33`, transform: `scale(${pop})` }} />
            <div style={{ position: "absolute", left: -1.5, top: up ? -reach * line : 0, width: 3, height: reach * line, background: colour }} />
            <div style={{ position: "absolute", left: 0, top: up ? -reach : reach, transform: `translate(-50%, ${up ? "-100%" : "0"}) scale(${pop})`, transformOrigin: up ? "50% 100%" : "50% 0%", whiteSpace: "nowrap", textAlign: "center", background: "rgba(8,12,22,0.86)", border: `2px solid ${colour}`, borderRadius: 14, padding: "10px 20px", boxShadow: "0 14px 40px rgba(0,0,0,0.45)" }}>
              {tag.label ? <div style={{ fontFamily: MONO, fontSize: 22, fontWeight: 700, letterSpacing: 2, color: colour, textTransform: "uppercase" }}>{tag.label}</div> : null}
              <div style={{ fontFamily: FONT, fontSize: 38, fontWeight: 800, color: "#FFFFFF", lineHeight: 1.15 }}>{tag.text}</div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
