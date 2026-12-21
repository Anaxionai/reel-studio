// Build a reel from its spec:  npm run make -- <id> [--voice <provider>] [--draft] [--no-render]
//   reels/<id>.json -> voiceover + timings in public/gen/<id>/ -> out/<id>.mp4 + out/<id>.sheet.jpg
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { loadConfig } from "./lib/config";
import { contactSheet } from "./lib/sheet";
import { PUBLIC, ROOT, ffmpeg, fromRoot, parseArgs, probe } from "./lib/tools";
import { trackWords } from "./lib/track";
import { estimateWords } from "./lib/words";
import { transcribe } from "./providers/stt";
import { pickTts } from "./providers/tts";
import { toLines } from "../src/lines";
import { FPS, type Line, type ReelProps, type ReelSpec, type ResolvedScene, type SceneSpec, type Word } from "../src/types";

const LEAD = 0.2; // silence before a synthetic line starts, so the scene lands first
const TAIL = 0.35; // breath after a line
const SILENT = 2.5;
const MAX_SILENT_CLIP = 20;

/** Newest chrome-headless-shell in Playwright's browser folder, or null. */
function playwrightShell(): string | null {
  const home = process.env.USERPROFILE ?? process.env.HOME ?? "";
  const base = [path.join(process.env.LOCALAPPDATA ?? "", "ms-playwright"), path.join(home, "Library", "Caches", "ms-playwright"), path.join(home, ".cache", "ms-playwright")].find((d) => existsSync(d));
  if (!base) return null;
  const exe = process.platform === "win32" ? "chrome-headless-shell.exe" : "chrome-headless-shell";
  const builds = readdirSync(base).filter((d) => d.startsWith("chromium_headless_shell-")).sort((a, b) => Number(b.split("-")[1]) - Number(a.split("-")[1]));
  for (const build of builds) {
    for (const sub of readdirSync(path.join(base, build))) {
      const candidate = path.join(base, build, sub, exe);
      if (existsSync(candidate)) return candidate;
    }
  }
  return null;
}

/** Subtract `by` from every `at` inside a scene (turns talk-track time into scene time). */
function shiftAts<T>(value: T, by: number): T {
  if (Array.isArray(value)) return value.map((v) => shiftAts(v, by)) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, k === "at" && typeof v === "number" ? Math.max(0, v - by) : shiftAts(v, by)])) as T;
  }
  return value;
}

const shift = <T extends { start: number; end: number }>(items: T[], by: number) => items.map((w) => ({ ...w, start: w.start + by, end: w.end + by }));
/** Items that fall inside [from, to), re-timed to start at 0. */
const slice = <T extends { start: number; end: number }>(items: T[], from: number, to: number) =>
  shift(items.filter((w) => w.end > from && w.start < to), -from).map((w) => ({ ...w, start: Math.max(0, w.start), end: Math.min(to - from, w.end) }));

const { flags, rest } = parseArgs();
const id = rest[0];
if (!id) throw new Error("Usage: npm run make -- <reel id> [--voice <provider>] [--draft] [--no-render]");

const specFile = fromRoot("reels", `${id}.json`);
if (!existsSync(specFile)) throw new Error(`No spec at reels/${id}.json`);
const spec = JSON.parse(readFileSync(specFile, "utf8")) as ReelSpec;
const config = loadConfig();
const genRel = `gen/${id}`;
mkdirSync(path.join(PUBLIC, genRel), { recursive: true });

const captionMode: ReelProps["captions"] = spec.captions === false ? false : spec.captions === "whisper" ? "words" : spec.captions === "plain" || spec.captions === "words" ? spec.captions : config.captions;
const anySpeech = spec.scenes.some((s) => s.say && s.from === undefined);
// `tempo` speeds the finished audio up or down after it is made (pitch kept). It is not sent to the
// provider, so changing it never re-voices a line or spends quota.
const { provider: _p, tempo: tempoRaw, ...voiceOverrides } = spec.voice ?? {};
const tempo = Math.min(2, Math.max(0.5, Number(tempoRaw ?? 1)));
const tts = anySpeech ? pickTts(config, flags.voice ?? spec.voice?.provider, voiceOverrides) : null;

// The talk track: one presenter video that scenes cut from. Its captions come from the spec or a transcript.
const cutsTrack = spec.scenes.some((s) => s.from !== undefined);
if (cutsTrack && !spec.track) throw new Error('A scene uses "from"/"to" but the reel has no "track" video.');
const trackAbs = spec.track ? path.join(PUBLIC, spec.track) : null;
if (trackAbs && !existsSync(trackAbs)) throw new Error(`Talk track not found at public/${spec.track}`);
let trackLines: Line[] = [];
let trackWordList: Word[] = [];
if (trackAbs && cutsTrack && captionMode) {
  if (spec.subtitles) trackLines = spec.subtitles;
  else {
    trackWordList = await trackWords(config, trackAbs);
    trackLines = toLines(trackWordList, 34);
  }
}

const scenes: ResolvedScene[] = [];
for (const [i, raw] of spec.scenes.entries()) {
  const n = i + 1;
  const onTrack = raw.from !== undefined;
  if (onTrack && raw.to === undefined) throw new Error(`Scene ${n}: "from" needs a "to".`);
  // Snap cuts to whole frames so the talk stays continuous across scenes.
  const from = onTrack ? Math.round(raw.from! * FPS) / FPS : 0;
  const to = onTrack ? Math.round(raw.to! * FPS) / FPS : 0;
  const scene: SceneSpec = onTrack ? shiftAts(raw, from) : raw;

  let audio: string | undefined;
  let words: Word[] = [];
  let lines: Line[] | undefined;
  let speech = 0;

  if (scene.say && tts && !onTrack) {
    const hash = createHash("sha1").update(JSON.stringify([tts.provider.name, tts.settings, scene.say])).digest("hex").slice(0, 10);
    // Named by content only, so moving or removing a scene never re-voices a line. Older files carried the scene number.
    const cached = readdirSync(path.join(PUBLIC, genRel)).find((f) => f.endsWith(`-${hash}.${tts.provider.ext}`));
    audio = `${genRel}/${cached ?? `v-${hash}.${tts.provider.ext}`}`;
    const audioAbs = path.join(PUBLIC, audio);
    const wordsFile = `${audioAbs}.words.json`;
    if (!existsSync(audioAbs)) {
      console.log(`  scene ${n}: voice (${tts.provider.name})`);
      const made = await tts.provider.synth(scene.say, audioAbs, tts.settings);
      const timed = made.words ?? (spec.captions === "whisper" ? await transcribe(config, audioAbs) : null);
      if (timed) writeFileSync(wordsFile, JSON.stringify(timed));
    }
    let timed = existsSync(wordsFile) ? (JSON.parse(readFileSync(wordsFile, "utf8")) as Word[]) : null;
    if (tempo !== 1) {
      const fastRel = audio.replace(/\.(\w+)$/, `-t${Math.round(tempo * 100)}.$1`);
      const fastAbs = path.join(PUBLIC, fastRel);
      if (!existsSync(fastAbs)) ffmpeg(["-i", audioAbs, "-filter:a", `atempo=${tempo}`, fastAbs]);
      audio = fastRel;
      timed = timed?.map((w) => ({ ...w, start: w.start / tempo, end: w.end / tempo })) ?? null;
    }
    speech = probe(path.join(PUBLIC, audio)).duration;
    words = shift(timed ?? estimateWords(scene.say, speech), LEAD);
  }

  let seconds = onTrack ? to - from : (scene.duration ?? (speech ? LEAD + speech + TAIL : SILENT));
  const resolved: ResolvedScene = { ...scene, seconds, audio, audioLead: LEAD, words };

  if (scene.backdrop) {
    const bgAbs = path.join(PUBLIC, scene.backdrop.src);
    if (!existsSync(bgAbs)) throw new Error(`Scene ${n}: backdrop not found at public/${scene.backdrop.src}`);
    if (/\.(mp4|webm|mov)$/i.test(bgAbs)) resolved.backdrop = { ...scene.backdrop, seconds: probe(bgAbs).duration, ...(scene.backdrop.film ? { startFrom: scenes.reduce((sum, s) => sum + s.seconds, 0) } : {}) };
    else if (!scene.backdrop.flat) {
      // Cut the bright subject out of the still as its own layer, so it can move in front of the rest.
      const fg = `${genRel}/bg-${path.basename(bgAbs).replace(/\.\w+$/, "")}.fg.png`;
      const fgAbs = path.join(PUBLIC, fg);
      if (!existsSync(fgAbs)) ffmpeg(["-i", bgAbs, "-filter_complex", "[0]format=gray,lutyuv=y='clip((val-52)*3.4,0,255)',gblur=sigma=3[a];[0][a]alphamerge", "-frames:v", "1", fgAbs]);
      resolved.backdrop = { ...scene.backdrop, fg };
    }
  }

  if (onTrack) {
    resolved.lines = slice(trackLines, from, to);
    resolved.words = slice(trackWordList, from, to);
    if (scene.type === "presenter" || scene.type === "clip") Object.assign(resolved, { src: (scene as { src?: string }).src ?? spec.track, startFrom: from });
    else resolved.trackAudio = { src: spec.track!, startFrom: from }; // the talk carries on under the cutaway
  }

  if (resolved.type === "presenter" || resolved.type === "clip") {
    const src = resolved.src ?? spec.track;
    if (!src) throw new Error(`Scene ${n}: no video ("src", or a reel "track").`);
    resolved.src = src;
    const clipAbs = path.join(PUBLIC, src);
    if (!existsSync(clipAbs)) throw new Error(`Scene ${n}: video not found at public/${src}`);
    const info = probe(clipAbs);
    const start = resolved.startFrom ?? 0;
    const left = info.duration - start;
    if (!onTrack && !scene.duration && !speech) seconds = Math.min(left, MAX_SILENT_CLIP);
    seconds = Math.min(seconds, left); // never run past the end of the video
    Object.assign(resolved, { seconds, clipWidth: info.width, clipHeight: info.height });
    const ownSpeech = resolved.type === "presenter" || resolved.transcribe;
    if (!onTrack && ownSpeech && !speech && captionMode && info.hasAudio) {
      const all = await trackWords(config, clipAbs);
      resolved.words = slice(all, start, start + seconds);
      lines = toLines(resolved.words, 34);
      resolved.lines = lines;
    }
  }
  scenes.push(resolved);
}

const props: ReelProps = { theme: { ...config.theme, ...spec.theme }, brand: config.brand, captions: captionMode, captionStyle: spec.captionStyle, progressBar: config.progressBar, music: spec.music, scenes };
const propsFile = path.join(PUBLIC, genRel, "props.json");
writeFileSync(propsFile, JSON.stringify(props, null, 2));
const total = scenes.reduce((sum, s) => sum + s.seconds, 0);
console.log(`  ${scenes.length} scenes, ${total.toFixed(1)} s -> public/${genRel}/props.json`);

if (flags["no-render"]) process.exit(0);

mkdirSync(fromRoot("out"), { recursive: true });
const out = fromRoot("out", `${id}${flags.draft ? ".draft" : ""}.mp4`);
// Render with the headless browser Playwright already installed when there is one. Remotion's own
// download does not start from some folders on Windows. REEL_BROWSER in .env overrides both.
const browser = process.env.REEL_BROWSER || playwrightShell();
const cmd = `npx remotion render src/index.ts Reel "${out}" --props="${propsFile}" --codec=h264 --crf=${flags.draft ? 28 : 18} --scale=${flags.draft ? 0.5 : 1} --log=error${browser ? ` --browser-executable="${browser}"` : ""}`;
const r = spawnSync(cmd, { cwd: ROOT, shell: true, stdio: "inherit" });
if (r.status !== 0) throw new Error("Render failed (see the output above).");

const sheet = contactSheet(out);
const info = probe(out);
console.log(`\n  video : ${path.relative(ROOT, out)}  (${info.width}x${info.height}, ${info.duration.toFixed(1)} s)`);
console.log(`  sheet : ${path.relative(ROOT, sheet)}  (look at this to check the result)`);
