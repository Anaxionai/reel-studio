import { ffmpeg, probe } from "./tools";

/** One image with 12 evenly spaced frames of a video: a cheap way to review a render. */
export function contactSheet(video: string, out = video.replace(/\.[^.]+$/, ".sheet.jpg")): string {
  const { duration } = probe(video);
  const every = Math.max(duration / 12, 0.1);
  ffmpeg(["-i", video, "-vf", `fps=1/${every.toFixed(3)},scale=270:-1,tile=6x2`, "-frames:v", "1", "-q:v", "3", "-update", "1", out]);
  return out;
}
