import React from "react";
import { AbsoluteFill } from "remotion";
import { FONT, LOOKS } from "../looks";
import type { InsertSceneSpec, ResolvedScene } from "../types";
import { LogoBug } from "./Brand";
import { Keyword } from "./Keyword";
import { PartList } from "./Parts";

/** A cutaway in the light or dark house style: logo, optional kicker + keyword, then the parts. */
export const InsertScene: React.FC<{ scene: ResolvedScene & InsertSceneSpec }> = ({ scene }) => {
  const pal = LOOKS[scene.look];
  const titled = Boolean(scene.keyword);
  return (
    <AbsoluteFill style={{ background: pal.background, fontFamily: FONT }}>
      <LogoBug on={scene.look} />
      {titled ? <Keyword kicker={scene.kicker} keyword={scene.keyword!} tone={scene.tone ?? pal.keyword} on={scene.look} from={0} /> : null}
      {/* Inserts hard-cut in and out (house style), so there is no scene fade here. */}
      <div style={{ position: "absolute", left: 64, right: 64, top: titled ? 520 : 300, bottom: 520, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 36 }}>
        <PartList parts={scene.parts} ctx={{ look: scene.look, words: scene.words }} />
      </div>
    </AbsoluteFill>
  );
};
