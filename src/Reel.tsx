import React from "react";
import { AbsoluteFill, Audio, Sequence, Series, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EndCard, LogoBug } from "./components/Brand";
import { Captions } from "./components/Captions";
import { ClipScene } from "./components/ClipScene";
import { InsertScene } from "./components/InsertScene";
import { PresenterScene } from "./components/PresenterScene";
import { BuildScene } from "./components/BuildScene";
import { SlamScene } from "./components/SlamScene";
import { TextScene } from "./components/TextScene";
import { FONT } from "./looks";
import { easeIn, easeInOut, progress } from "./motion";
import { FPS, sceneFrames, type Look, type ReelProps, type ResolvedScene, type Theme } from "./types";

const Background: React.FC<{ theme: Theme }> = ({ theme }) => {
  const frame = useCurrentFrame();
  // Slow drift so text scenes are never a frozen frame.
  const x = 50 + Math.sin(frame / 90) * 18;
  const y = 30 + Math.cos(frame / 120) * 12;
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(900px 900px at ${x}% ${y}%, ${theme.bg2} 0%, transparent 70%), radial-gradient(800px 800px at ${100 - x}% ${100 - y}%, ${theme.accent}33 0%, transparent 65%), ${theme.bg}`,
      }}
    />
  );
};

const ProgressBar: React.FC<{ theme: Theme }> = ({ theme }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return <div style={{ position: "absolute", top: 0, left: 0, height: 8, width: `${(frame / durationInFrames) * 100}%`, background: theme.accent }} />;
};

/** What the captions and logo sit on in this scene. */
const surface = (s: ResolvedScene): Look => (s.type === "insert" ? s.look : s.type === "slam" || s.type === "buildup" ? s.look ?? "dark" : s.type === "clip" && s.tilt ? "light" : "dark");

// To add a scene type: add its spec to SceneSpec in types.ts, a component in components/, and a case here.
const SceneView: React.FC<{ scene: ResolvedScene; frames: number; isLast: boolean; props: ReelProps }> = ({ scene, frames, isLast, props }) => {
  switch (scene.type) {
    case "presenter": return <PresenterScene scene={scene} frames={frames} />;
    case "insert": return <InsertScene scene={scene} />;
    case "slam": return <SlamScene scene={scene} />;
    case "buildup": return <BuildScene scene={scene} />;
    case "endcard": return <EndCard brand={props.brand} />;
    case "clip": return <><ClipScene scene={scene} theme={props.theme} frames={frames} isLast={isLast} />{scene.frame === "none" ? null : <LogoBug on={surface(scene)} />}</>;
    default: return <><TextScene scene={scene} theme={props.theme} frames={frames} isLast={isLast} /><LogoBug on="dark" /></>;
  }
};

/**
 * Optional camera moves. Entrances ease out, exits ease in, and motion blur covers the fast part,
 * so a zoom or whip reads as one move across the cut rather than two separate ones.
 */
const Camera: React.FC<{ scene: ResolvedScene; frames: number; children: React.ReactNode }> = ({ scene, frames, children }) => {
  const frame = useCurrentFrame();
  if (!scene.enter && !scene.exit && !scene.punch?.length) return <>{children}</>;
  let scale = 1;
  let x = 0;
  let blur = 0;
  if (scene.enter) {
    const p = progress(frame, 0, 9);
    if (scene.enter === "zoom") scale *= 1.4 - 0.4 * p;
    else x += (1 - p) * 100;
    blur += (1 - p) * 14;
  }
  if (scene.exit) {
    const q = progress(frame, frames - 6, 6, easeIn);
    if (scene.exit === "zoom") scale *= 1 + q * 0.5;
    else x -= q * 100;
    blur += q * 14;
  }
  for (const hit of scene.punch ?? []) {
    const at = Math.round(hit.at * FPS);
    scale *= 1 + ((hit.scale ?? 1.1) - 1) * (progress(frame, at, 4) - progress(frame, at + 4, 12, easeInOut));
  }
  return <AbsoluteFill style={{ transform: `translateX(${x}%) scale(${scale})`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined }}>{children}</AbsoluteFill>;
};

export const Reel: React.FC<ReelProps> = (props) => {
  const { theme, scenes, captions, captionStyle, music, progressBar } = props;
  return (
    <AbsoluteFill style={{ fontFamily: FONT, color: theme.text }}>
      <Background theme={theme} />
      <Series>
        {scenes.map((scene, i) => {
          const frames = sceneFrames(scene);
          const hasCaptions = captions && scene.type !== "endcard" && (scene.words.length > 0 || (scene.lines?.length ?? 0) > 0);
          return (
            <Series.Sequence key={i} durationInFrames={frames}>
              <Camera scene={scene} frames={frames}>
                <SceneView scene={scene} frames={frames} isLast={i === scenes.length - 1} props={props} />
              </Camera>
              {scene.audio ? (
                <Sequence from={Math.round(scene.audioLead * FPS)}>
                  <Audio src={staticFile(scene.audio)} />
                </Sequence>
              ) : null}
              {(scene.sfx ?? []).map((fx, k) => (
                <Sequence key={`fx${k}`} from={Math.round(fx.at * FPS)} layout="none">
                  <Audio src={staticFile(`sfx/${fx.name}.mp3`)} volume={fx.volume ?? 0.5} />
                </Sequence>
              ))}
              {scene.trackAudio ? <Audio src={staticFile(scene.trackAudio.src)} startFrom={Math.round(scene.trackAudio.startFrom * FPS)} /> : null}
              {hasCaptions ? <Captions words={scene.words} lines={scene.lines} mode={captions} look={captionStyle} on={surface(scene)} theme={theme} /> : null}
            </Series.Sequence>
          );
        })}
      </Series>
      {music ? <Audio src={staticFile(music.src)} volume={music.volume ?? 0.12} loop /> : null}
      {progressBar ? <ProgressBar theme={theme} /> : null}
    </AbsoluteFill>
  );
};
