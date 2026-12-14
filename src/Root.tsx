import React from "react";
import { Composition } from "remotion";
import { Reel } from "./Reel";
import { DEFAULT_BRAND, DEFAULT_THEME, FPS, HEIGHT, WIDTH, sceneFrames, type ReelProps } from "./types";

// Shown in `npm run studio` when no props file is passed.
const previewProps: ReelProps = {
  theme: DEFAULT_THEME,
  brand: DEFAULT_BRAND,
  captions: "words",
  progressBar: false,
  scenes: [
    { type: "hook", text: "Preview *reel*", sub: "Run npm run make -- demo", seconds: 2.5, audioLead: 0, words: [] },
    { type: "cta", text: "Edit reels/*.json", seconds: 2.5, audioLead: 0, words: [] },
  ],
};

export const Root: React.FC = () => (
  <Composition
    id="Reel"
    component={Reel}
    width={WIDTH}
    height={HEIGHT}
    fps={FPS}
    durationInFrames={150}
    defaultProps={previewProps}
    calculateMetadata={({ props }) => ({
      durationInFrames: props.scenes.reduce((n, s) => n + sceneFrames(s), 0),
    })}
  />
);
