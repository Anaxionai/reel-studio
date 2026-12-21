import React from "react";
import { AbsoluteFill, Easing, Img, Loop, OffthreadVideo, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FPS, type Backdrop as BackdropSpec, type BackdropMove, type Look } from "../types";
import { progress } from "../motion";
import { LiveBg } from "./LiveBg";

const MOVES: BackdropMove[] = ["push", "left", "up", "right", "pull", "down"];
const VECTOR: Record<BackdropMove, [number, number]> = { push: [0, 0], pull: [0, 0], left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };
const settle = Easing.out(Easing.quad);

/** Same picture, same move every render: the default move is picked from the file name. */
const pickMove = (src: string): BackdropMove => MOVES[[...src].reduce((a, c) => a + c.charCodeAt(0), 0) % MOVES.length];

/** Repeatable pseudo-random number in 0..1 for dust mote `i`. */
const rnd = (i: number, salt: number) => {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Dust in the air between the picture and the content: small sharp motes far away, a few large soft ones near the lens. */
const Dust: React.FC<{ frame: number; look: Look; shift: [number, number] }> = ({ frame, look, shift }) => (
  <AbsoluteFill>
    {Array.from({ length: 26 }, (_, i) => {
      const near = i % 6 === 0;
      const size = near ? 26 + rnd(i, 1) * 30 : 3 + rnd(i, 1) * 5;
      const depth = near ? 2.2 : 0.6 + rnd(i, 2);
      const rise = ((rnd(i, 3) * 2100 - frame * (0.5 + rnd(i, 4) * 0.9) * depth) % 2100 + 2100) % 2100 - 90;
      const x = rnd(i, 5) * 1080 + Math.sin(frame / (34 + rnd(i, 6) * 30) + i) * 22 * depth + shift[0] * depth;
      const blink = 0.55 + 0.45 * Math.sin(frame / (16 + rnd(i, 7) * 20) + i * 2);
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: x,
            top: rise + shift[1] * depth,
            width: size,
            height: size,
            borderRadius: "50%",
            background: look === "dark" ? (i % 5 === 0 ? "#c6ff3d" : "#8fc7ff") : "#5a6b85",
            opacity: (near ? 0.1 : 0.42) * blink,
            filter: near ? "blur(9px)" : undefined,
          }}
        />
      );
    })}
  </AbsoluteFill>
);

/**
 * What sits behind a scene's content. A clip loops. A still is split into depth layers and filmed by a
 * camera that is already moving when the scene cuts in and settles: the soft far layer moves a little,
 * the sharp subject cut out of it moves more, dust drifts in front. With no backdrop: the house moving grid.
 */
export const Backdrop: React.FC<{ backdrop?: BackdropSpec; look: Look; live?: boolean }> = ({ backdrop, look, live }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  if (!backdrop) return live ? <LiveBg look={look} /> : null;
  const isVideo = /\.(mp4|webm|mov)$/i.test(backdrop.src);
  const dim = backdrop.dim ?? 0.62;
  const fill: React.CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" };

  const move = backdrop.move ?? pickMove(backdrop.src);
  const [vx, vy] = VECTOR[move];
  const p = progress(frame, 0, Math.max(30, durationInFrames), settle);
  const zoom = move === "push" ? p : move === "pull" ? 1 - p : 0.5;
  const float = Math.sin(frame / 38) * 7;
  // How far each depth travels over the scene, in pixels. Near things move more: that difference is the depth.
  const layer = (travel: number, scaleFrom: number, scaleBy: number, bob = 0): React.CSSProperties => ({
    ...fill,
    transform: `translate(${vx * travel * (p - 0.5)}px, ${vy * travel * (p - 0.5) + bob}px) scale(${scaleFrom + scaleBy * zoom})`,
  });
  const sweep = interpolate(frame, [0, 22], [-30, 130], { extrapolateRight: "clamp", easing: settle });
  const band = look === "dark" ? `rgba(5,7,12,${Math.min(1, dim + 0.3)})` : `rgba(255,255,255,${Math.min(1, dim + 0.2)})`;

  return (
    <AbsoluteFill style={{ overflow: "hidden", background: look === "dark" ? "#05070c" : "#fff" }}>
      {isVideo && backdrop.startFrom !== undefined ? (
        // One long film shared by several scenes: each scene plays its own stretch, so the picture runs on across the cut.
        <OffthreadVideo src={staticFile(backdrop.src)} muted startFrom={Math.round(backdrop.startFrom * FPS)} style={fill} />
      ) : isVideo ? (
        <Loop durationInFrames={Math.max(1, Math.floor((backdrop.seconds ?? 5) * FPS) - 1)}>
          <OffthreadVideo src={staticFile(backdrop.src)} muted style={fill} />
        </Loop>
      ) : backdrop.fg ? (
        <Img src={staticFile(backdrop.src)} style={{ ...layer(50, 1.1, 0.05), filter: "blur(7px)" }} />
      ) : (
        <Img src={staticFile(backdrop.src)} style={layer(70, 1.08, 0.1)} />
      )}
      <AbsoluteFill style={{ background: look === "dark" ? `rgba(5,7,12,${dim})` : `rgba(255,255,255,${dim})` }} />
      {!isVideo && backdrop.fg && <Img src={staticFile(backdrop.fg)} style={{ ...layer(150, 1.1, 0.16, float), opacity: Math.min(0.8, (1 - dim) * (look === "dark" ? 1.6 : 1)) }} />}
      {/* Darker at the top and bottom, where the title and captions sit. */}
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${band} 0%, transparent 30%, transparent 62%, ${band} 100%)` }} />
      {!isVideo && <Dust frame={frame} look={look} shift={[vx * -110 * (p - 0.5), vy * -110 * (p - 0.5)]} />}
      {!isVideo && look === "dark" && sweep < 130 && (
        <AbsoluteFill style={{ background: `linear-gradient(105deg, transparent ${sweep - 14}%, rgba(198,255,61,0.16) ${sweep}%, transparent ${sweep + 14}%)` }} />
      )}
    </AbsoluteFill>
  );
};
