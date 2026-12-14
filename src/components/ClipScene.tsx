import React from "react";
import { AbsoluteFill, OffthreadVideo, interpolate, staticFile } from "remotion";
import { GOLD, LOOKS } from "../looks";
import { ENTER, easeInOut, easeOut, progress, useEnterExit } from "../motion";
import { FPS, HEIGHT, WIDTH, type ClipSceneSpec, type ResolvedScene, type Theme } from "../types";

type Props = { scene: ResolvedScene & ClipSceneSpec; theme: Theme; frames: number; isLast: boolean };

// Space the clip may use. The top is kept clear for the title and the app's own UI,
// the bottom for captions and the app's caption/buttons overlay.
const MAX_W = 940;
const MAX_H = 1180;
const BAR = 64;

export const ClipScene: React.FC<Props> = ({ scene, theme, frames, isLast }) => {
  const { frame, enter, exit } = useEnterExit(frames, !isLast);
  const frameKind = scene.frame ?? "phone";
  const cw = scene.clipWidth ?? 1080;
  const ch = scene.clipHeight ?? 1920;
  const barH = frameKind === "browser" ? BAR : 0;
  // "none" fills the whole canvas (for finished vertical footage such as the brand outro).
  const full = frameKind === "none";
  const fit = Math.min(MAX_W / cw, (MAX_H - barH) / ch);
  const w = full ? WIDTH : Math.round(cw * fit);
  const h = full ? HEIGHT : Math.round(ch * fit);

  const target = scene.zoom ?? (full ? 1 : 1.06);
  const [fx, fy] = scene.focus ?? [0.5, 0.5];
  const zoom =
    scene.zoomAt === undefined
      ? interpolate(frame, [0, frames], [1, target], { easing: easeInOut, extrapolateRight: "clamp" }) // slow push-in
      : 1 + (target - 1) * progress(frame, Math.round(scene.zoomAt * FPS), 12, easeOut); // quick punch-in

  const radius = frameKind === "phone" ? 56 : frameKind === "browser" ? 24 : 0;
  const border = frameKind === "phone" ? 14 : 0;
  const titleIn = progress(frame, 4, ENTER);

  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: full ? 0 : 200, opacity: 1 - exit, background: scene.tilt ? LOOKS.light.background : undefined, perspective: 2200 }}>
      {scene.title && !full ? (
        <div style={{ color: scene.tilt ? LOOKS.light.ink : undefined, fontSize: 60, fontWeight: 800, letterSpacing: -1, marginBottom: 44, textAlign: "center", padding: "0 80px", opacity: titleIn, transform: `translateY(${(1 - titleIn) * 24}px)` }}>
          {scene.title}
        </div>
      ) : null}
      <div
        style={{
          width: w + border * 2,
          borderRadius: radius,
          border: border ? `${border}px solid #0A0A0F` : undefined,
          overflow: "hidden",
          background: "#0A0A0F",
          boxShadow: full ? undefined : `0 40px 120px rgba(0,0,0,0.55), 0 0 0 2px ${theme.accent}40`,
          opacity: enter,
          transform: full ? undefined : `translateY(${(1 - enter) * 70 + exit * 40}px) scale(${0.95 + enter * 0.05})${scene.tilt ? ` rotateX(${14 - enter * 4}deg) rotateY(${-10 + (frame / frames) * 6}deg)` : ""}`,
        }}
      >
        {frameKind === "browser" ? (
          <div style={{ height: BAR, background: "#1C1F2B", display: "flex", alignItems: "center", gap: 12, padding: "0 24px" }}>
            {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
              <div key={c} style={{ width: 16, height: 16, borderRadius: 8, background: c }} />
            ))}
            <div style={{ marginLeft: 16, flex: 1, height: 36, borderRadius: 18, background: "#0F111A", color: theme.muted, fontSize: 22, display: "flex", alignItems: "center", padding: "0 20px" }}>
              {scene.url ?? ""}
            </div>
          </div>
        ) : null}
        <div style={{ width: w, height: h, overflow: "hidden", position: "relative" }}>
          <OffthreadVideo
            src={staticFile(scene.src)}
            startFrom={Math.round((scene.startFrom ?? 0) * FPS)}
            volume={scene.clipVolume ?? (scene.transcribe ? 1 : 0)}
            style={{ width: w, height: h, objectFit: "cover", transform: `scale(${zoom})`, transformOrigin: `${fx * 100}% ${fy * 100}%` }}
          />
          {(scene.glow ?? []).map((g, i) => {
            const at = Math.round(g.at * FPS);
            const on = progress(frame, at, 8) - (g.for === undefined ? 0 : progress(frame, at + Math.round(g.for * FPS), 8));
            const pulse = 0.75 + Math.sin((frame - at) / 5) * 0.25;
            return <div key={i} style={{ position: "absolute", left: `${g.box[0] * 100}%`, top: `${g.box[1] * 100}%`, width: `${g.box[2] * 100}%`, height: `${g.box[3] * 100}%`, borderRadius: 14, border: `4px solid ${GOLD}`, boxShadow: `0 0 ${40 * pulse}px ${12 * pulse}px ${GOLD}AA`, opacity: on }} />;
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
