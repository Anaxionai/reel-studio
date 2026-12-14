// Prepare footage you supply (talking clips, screen recordings) before it goes into a reel.
//   npm run prep -- vertical <in> <out> [--fit crop|blur]   make it 1080x1920
//   npm run prep -- silence  <in> <out> [--margin 0.2sec]   cut out the silences
//   npm run prep -- trim     <in> <out> --from 3 --to 12    keep a section (seconds)
//   npm run prep -- loud     <in> <out>                     even out the loudness
//   npm run prep -- sheet    <in>                           contact sheet for review
//   npm run prep -- transcript <in>                         timed caption lines, for planning cuts and overlays
import path from "node:path";
import { toLines } from "../src/lines";
import { loadConfig } from "./lib/config";
import { contactSheet } from "./lib/sheet";
import { trackWords } from "./lib/track";
import { ffmpeg, parseArgs, run } from "./lib/tools";

const { flags, rest } = parseArgs();
const [action, input, output] = rest;
const need = (v: string | undefined, what: string) => {
  if (!v) throw new Error(`Missing ${what}. See the usage notes at the top of scripts/prep.ts.`);
  return v;
};
const src = need(input, "input file");
const enc = ["-c:v", "libx264", "-crf", "18", "-preset", "medium", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k"];

switch (action) {
  case "vertical": {
    const vf =
      flags.fit === "blur"
        ? "split[a][b];[a]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,gblur=sigma=30[bg];[b]scale=1080:1920:force_original_aspect_ratio=decrease[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2"
        : "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920";
    ffmpeg(["-i", src, "-vf", vf, ...enc, need(output, "output file")]);
    break;
  }
  case "silence":
    run("auto-editor", [src, "--margin", flags.margin ?? "0.2sec", "--no-open", "-o", need(output, "output file")], { stdio: "inherit" });
    break;
  case "trim":
    ffmpeg(["-ss", need(flags.from, "--from"), "-to", need(flags.to, "--to"), "-i", src, ...enc, need(output, "output file")]);
    break;
  case "loud":
    ffmpeg(["-i", src, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", need(output, "output file")]);
    break;
  case "sheet":
    console.log(contactSheet(src));
    break;
  case "transcript":
    for (const l of toLines(await trackWords(loadConfig(), path.resolve(src)), 60)) console.log(`${l.start.toFixed(1).padStart(6)} - ${l.end.toFixed(1).padStart(6)}  ${l.text}`);
    break;
  default:
    throw new Error(`Unknown action "${action}". Use vertical, silence, trim, loud, sheet or transcript.`);
}
if (output) console.log(`wrote ${output}`);
