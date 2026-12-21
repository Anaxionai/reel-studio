// Render a reel's 3D film with Blender and put it behind the reel:
//   npm run film -- <reel id> --script scripts/blender/<name>.py [--stills 60,125,440] [--blend] [--frames <folder>] [--scale 67]
//
//   (no flag)   render every frame (slow: minutes to hours), then encode public/bg/<reel id>-film.mp4
//   --stills    render only these frames, small, into out/3d/<reel id>/stills to check the look first
//   --blend     save out/3d/<reel id>.blend to open in Blender or render on a faster computer
//   --frames    skip rendering: encode a folder of f_0001.png ... frames that were rendered elsewhere
//
// The Blender script reads the reel's timings from public/gen/<reel id>/props.json, so run
// `npm run make -- <reel id> --no-render` first whenever the script or the voice changes.
// A stopped render carries on where it left off: frames that exist are kept.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync } from "node:fs";
import path from "node:path";
import { PUBLIC, ffmpeg, find, fromRoot, parseArgs } from "./lib/tools";

/** Blender is rarely on PATH: also look where its Windows and macOS installers put it. */
export function findBlender(): string | null {
  const onPath = find("blender");
  if (onPath) return onPath;
  const base = "C:/Program Files/Blender Foundation";
  if (existsSync(base)) {
    for (const dir of readdirSync(base).sort().reverse()) {
      const exe = path.join(base, dir, "blender.exe");
      if (existsSync(exe)) return exe;
    }
  }
  const mac = "/Applications/Blender.app/Contents/MacOS/Blender";
  return existsSync(mac) ? mac : null;
}

if (process.argv[1]?.endsWith("film.ts")) {
  const { flags, rest } = parseArgs();
  const id = rest[0];
  if (!id) throw new Error("Usage: npm run film -- <reel id> --script scripts/blender/<name>.py [--stills 60,125] [--blend] [--frames <folder>]");
  const out = fromRoot("out", "3d", id).replace(/\\/g, "/");
  const frames = flags.frames ? path.resolve(flags.frames) : path.join(out, "frames");

  if (!flags.frames) {
    const blender = findBlender();
    if (!blender) throw new Error("Blender is not installed. Install it with: winget install BlenderFoundation.Blender");
    if (!flags.script) throw new Error("Name the Blender script: --script scripts/blender/<name>.py");
    const props = path.join(PUBLIC, "gen", id, "props.json");
    if (!existsSync(props)) throw new Error(`No timings yet. Run: npm run make -- ${id} --no-render`);
    mkdirSync(frames, { recursive: true });
    const job = flags.blend ? ["--save", `${out}.blend`] : flags.stills ? ["--out", `${out}/stills`, "--frame", flags.stills, "--scale", flags.scale ?? "40"] : ["--out", frames.replace(/\\/g, "/"), "--scale", flags.scale ?? "67"];
    const r = spawnSync(blender, ["-b", "--factory-startup", "--python", fromRoot(flags.script), "--", "--props", props, ...job], { stdio: ["ignore", "ignore", "inherit"] });
    if (r.status !== 0) throw new Error(`Blender failed (exit ${r.status}).`);
    if (flags.blend) console.log(`  saved: out/3d/${id}.blend`);
    if (flags.stills) console.log(`  stills: out/3d/${id}/stills`);
    if (flags.blend || flags.stills) process.exit(0);
  }

  const film = path.join(PUBLIC, "bg", `${id}-film.mp4`);
  ffmpeg(["-framerate", "30", "-start_number", "1", "-i", path.join(frames, "f_%04d.png"), "-vf", "scale=1080:1920:flags=lanczos", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "16", "-g", "15", film]);
  console.log(`  film : public/bg/${id}-film.mp4`);
  console.log(`  use it in every scene:  "backdrop": { "src": "bg/${id}-film.mp4", "film": true, "dim": 0.04 }`);
  console.log(`  then: npm run make -- ${id}`);
}
