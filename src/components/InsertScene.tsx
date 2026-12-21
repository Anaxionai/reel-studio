import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FONT, LOOKS } from "../looks";
import { FPS, type InsertSceneSpec, type ResolvedScene } from "../types";
import { LogoBug } from "./Brand";
import { Keyword } from "./Keyword";
import { Backdrop } from "./Backdrop";
import { PartList } from "./Parts";
import { Tags } from "./Tags";

/** A cutaway in the light or dark house style: logo, optional kicker + keyword, then the parts. */
export const InsertScene: React.FC<{ scene: ResolvedScene & InsertSceneSpec }> = ({ scene }) => {
  const pal = LOOKS[scene.look];
  const titled = Boolean(scene.keyword);
  // Tags are pinned to the frame, not stacked with the other parts.
  const tags = scene.parts.filter((p) => p.part === "tag");
  const parts = scene.parts.filter((p) => p.part !== "tag");
  // House rule: a cutaway never sits still: a slow push-in for the whole shot, with no easing.
  // It starts slightly small and stops at 1.06 so wide parts stay inside the frame and clear of the captions.
  const push = Math.min(0.97 + (useCurrentFrame() / FPS) * 0.03, 1.06);
  return (
    <AbsoluteFill style={{ background: pal.background, fontFamily: FONT }}>
      <Backdrop backdrop={scene.backdrop} look={scene.look} live={scene.bg === "live"} />
      <LogoBug on={scene.look} />
      {titled ? <Keyword kicker={scene.kicker} keyword={scene.keyword!} tail={scene.tail} tone={scene.tone ?? pal.keyword} on={scene.look} from={0} /> : null}
      {/* Inserts hard-cut in and out (house style), so there is no scene fade here. */}
      <div style={{ position: "absolute", left: 64, right: 64, top: titled ? 560 : 320, bottom: 560, transform: `scale(${push})`, transformOrigin: "50% 45%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 36 }}>
        <PartList parts={parts} ctx={{ look: scene.look, words: scene.words }} />
      </div>
      {tags.length ? <Tags tags={tags} /> : null}
    </AbsoluteFill>
  );
};
