import { Easing, interpolate, useCurrentFrame } from "remotion";

// House motion values (30 fps). Entrances ease out and take longer than exits,
// which ease in. Change them here, not per scene.
export const ENTER = 14;
export const EXIT = 8;
export const STAGGER = 2;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const easeOut = Easing.out(Easing.cubic);
export const easeIn = Easing.in(Easing.cubic);
export const easeInOut = Easing.inOut(Easing.cubic);

/** 0 to 1 over `length` frames starting at `from`. */
export const progress = (frame: number, from: number, length: number, easing = easeOut) =>
  interpolate(frame, [from, from + length], [0, 1], { ...clamp, easing });

/** Entrance and exit progress for a scene that lasts `frames`. */
export const useEnterExit = (frames: number, hasExit = true) => {
  const frame = useCurrentFrame();
  const enter = progress(frame, 0, ENTER);
  const exit = hasExit ? progress(frame, frames - EXIT, EXIT, easeIn) : 0;
  return { frame, enter, exit, opacity: enter * (1 - exit) };
};
