import React from "react";
import { AbsoluteFill, OffthreadVideo, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FONT } from "../looks";
import { ENTER, easeOut, progress } from "../motion";
import type { Chip, PresenterSceneSpec, ResolvedScene } from "../types";
import { LogoBug } from "./Brand";
import { Cursor } from "./Cursor";
import { Keyword, toFrame } from "./Keyword";

type Props = { scene: ResolvedScene & PresenterSceneSpec; frames: number };

const PUNCH = 5; // frames a punch-in takes: fast, eased, never a hard jump

const Chips: React.FC<{ chips: Chip[] }> = ({ chips }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 64, right: 64, top: 300, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 26, fontFamily: FONT }}>
      {chips.map((c, i) => {
        const at = toFrame(c.at);
        if (frame < at) return null;
        const p = progress(frame, at, ENTER);
        const clickAt = at + 18;
        const pressed = c.click ? progress(frame, clickAt, 4) - progress(frame, clickAt + 4, 6) : 0;
        const primary = c.kind === "button" || (c.kind === "check" && c.click);
        const small = c.kind === "chip";
        return (
          <div key={i} style={{ position: "relative", opacity: p, transform: `translateY(${(1 - p) * 30}px) scale(${1 - pressed * 0.05})`, transformOrigin: "left center" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 22,
                padding: small ? "16px 30px" : "26px 40px",
                borderRadius: small ? 40 : 30,
                fontSize: small ? 36 : 50,
                fontWeight: 800,
                letterSpacing: -1,
                background: primary ? "#1B44E0" : "rgba(255,255,255,0.94)",
                color: primary ? "#fff" : "#111214",
                boxShadow: "0 18px 50px rgba(0,0,0,0.28)",
              }}
            >
              {c.kind === "check" ? (
                <div style={{ width: 54, height: 54, borderRadius: 14, background: primary ? "rgba(255,255,255,0.22)" : "#1B44E0", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36 }}>✓</div>
              ) : null}
              {c.label}
              {c.kind === "button" ? <span style={{ fontSize: 40 }}>↗</span> : null}
            </div>
            {c.click ? (
              <div style={{ position: "absolute", right: 60, bottom: 10, opacity: progress(frame, at + 6, 8), transform: `translate(${(1 - progress(frame, at + 6, 12)) * 120}px, ${(1 - progress(frame, at + 6, 12)) * 90}px)` }}>
                <Cursor clickAt={clickAt} />
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};

export const PresenterScene: React.FC<Props> = ({ scene, frames }) => {
  const frame = useCurrentFrame();
  const zooms = [...(scene.zooms ?? [])].sort((a, b) => a.at - b.at);
  // Hold each zoom level; move to the next over PUNCH frames.
  let scale = 1;
  for (const z of zooms) {
    const at = toFrame(z.at);
    scale = interpolate(frame, [at, at + PUNCH], [scale, z.scale], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOut });
  }
  const [fx, fy] = scene.focus ?? [0.5, 0.35];
  const overlays = [...(scene.overlays ?? [])].sort((a, b) => a.at - b.at);
  const chipsStart = scene.chips?.length ? Math.min(...scene.chips.map((c) => toFrame(c.at))) : Infinity;

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <OffthreadVideo
        src={staticFile(scene.src!)}
        startFrom={toFrame(scene.startFrom ?? 0)}
        volume={scene.volume ?? 1}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${scale})`, transformOrigin: `${fx * 100}% ${fy * 100}%` }}
      />
      {/* Darken the top so white and lime titles read on any footage. */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.42) 0%, rgba(0,0,0,0) 34%)" }} />
      {overlays.map((o, i) => {
        const from = toFrame(o.at);
        // An overlay ends when its time is up, the next one starts, or the chips take the space.
        const natural = o.for !== undefined ? from + toFrame(o.for) : frames;
        const next = overlays[i + 1] ? toFrame(overlays[i + 1].at) : Infinity;
        return <Keyword key={i} kicker={o.kicker} keyword={o.keyword} tail={o.tail} tone={o.tone ?? "lime"} on="dark" from={from} until={Math.min(natural, next, chipsStart)} shadow />;
      })}
      {scene.chips?.length ? <Chips chips={scene.chips} /> : null}
      <LogoBug on="dark" />
    </AbsoluteFill>
  );
};
