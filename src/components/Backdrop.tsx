import React from "react";
import { AbsoluteFill, Img, Loop, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { FPS, type Backdrop as BackdropSpec, type Look } from "../types";
import { LiveBg } from "./LiveBg";

/**
 * What sits behind a scene's content: a moving clip or a still (with a slow drift) from public/,
 * dimmed so text stays readable, or the house moving grid when there is none.
 */
export const Backdrop: React.FC<{ backdrop?: BackdropSpec; look: Look; live?: boolean }> = ({ backdrop, look, live }) => {
  const frame = useCurrentFrame();
  if (!backdrop) return live ? <LiveBg look={look} /> : null;
  const isVideo = /\.(mp4|webm|mov)$/i.test(backdrop.src);
  const dim = backdrop.dim ?? 0.62;
  const fill: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover" };
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {isVideo ? (
        <Loop durationInFrames={Math.max(1, Math.floor((backdrop.seconds ?? 5) * FPS) - 1)}>
          <OffthreadVideo src={staticFile(backdrop.src)} muted style={fill} />
        </Loop>
      ) : (
        <Img src={staticFile(backdrop.src)} style={{ ...fill, transform: `scale(${1.04 + Math.min(frame / 1500, 0.1)})` }} />
      )}
      {/* The dim keeps text contrast; darker at the top and bottom where the title and captions sit. */}
      <AbsoluteFill style={{ background: look === "dark" ? `linear-gradient(180deg, rgba(5,7,12,${Math.min(1, dim + 0.2)}) 0%, rgba(5,7,12,${dim}) 35%, rgba(5,7,12,${dim}) 60%, rgba(5,7,12,${Math.min(1, dim + 0.25)}) 100%)` : `rgba(255,255,255,${dim})` }} />
    </AbsoluteFill>
  );
};
