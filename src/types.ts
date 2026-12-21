// Shared between the pipeline scripts (scripts/) and the Remotion compositions (src/).
// This file is the reference for what a reel spec (reels/<id>.json) may contain.

/** One spoken word. Times are seconds from the start of its scene. */
export type Word = { text: string; start: number; end: number };
/** One caption line. Times are seconds from the start of its scene. */
export type Line = { text: string; start: number; end: number };

export type Theme = { bg: string; bg2: string; accent: string; text: string; muted: string };

/** Colour roles from docs/STYLE.md: lime = topic or good, red = problem, blue = label, white = neutral. */
export type Tone = "lime" | "red" | "blue" | "white";
/** The two insert styles: light for concepts and problems, dark for product and code. */
export type Look = "light" | "dark";

/** Per-reel voice override. Anything left out comes from reel.config.json. */
export type VoiceSpec = { provider?: string; voice?: string; model?: string; speed?: number; /** Speed the finished audio up (1.25 = 25% faster) without re-voicing. */ tempo?: number };

/**
 * TIME RULE: every `at` is in seconds from the start of its scene, EXCEPT in a scene that has
 * `from`/`to` (a cut from the talk track): there every `at` is talk-track time, as read off the transcript.
 */
/** A clip or still from public/ behind a scene (for example a generated background). `seconds` is filled in by make. */
export type BackdropMove = "push" | "pull" | "left" | "right" | "up" | "down";
export type Backdrop = {
  src: string;
  /** 0 to 1, how much it is darkened. Default 0.62. */
  dim?: number;
  /** Camera move over a still. Left out, one is picked from the file name. */
  move?: BackdropMove;
  /** For a clip: true plays it as one film across the reel (this scene shows the stretch that matches its place in the reel). */
  film?: boolean;
  /** For a clip: start playing from this second and do not loop (scenes that share one long film). */
  startFrom?: number;
  /** true keeps a still as one layer (no cut-out subject moving in front of it). */
  flat?: boolean;
  /** Worked out by make: clip length, and the subject cut out of a still as its own layer. */
  seconds?: number;
  fg?: string;
};

type SceneCommon = {
  /** Voiceover line (synthetic voice). Not used in scenes cut from the talk track. */
  say?: string;
  /** Force the scene length in seconds. */
  duration?: number;
  /** Cut from the reel's talk track: start and end in track seconds. */
  from?: number;
  to?: number;
  /** Sound effects: `name` is a file in public/sfx without ".mp3". House rule: at most 5 in a reel. */
  sfx?: { at: number; name: string; volume?: number }[];
  /** Camera move as the scene starts or ends. Default is the house hard cut. */
  enter?: "zoom" | "whip";
  exit?: "zoom" | "whip";
  /** Moving or still background behind insert, slam and buildup scenes. */
  backdrop?: Backdrop;
  /** Quick punch-ins on a beat: in over 4 frames, back out over 12. */
  punch?: { at: number; scale?: number }[];
};

/** Small kicker line plus one big keyword, top left. */
export type Overlay = { at: number; for?: number; kicker?: string; keyword: string; /** Small line under the keyword, right-aligned. */ tail?: string; tone?: Tone };
/** Tappable-looking call-to-action chip over the presenter. `click` shows the cursor pressing it. */
export type Chip = { at: number; label: string; kind?: "check" | "button" | "chip"; click?: boolean };

export type TextSceneSpec = SceneCommon & {
  type: "hook" | "text" | "cta";
  /** On-screen headline. Wrap words in *asterisks* to colour them with the accent. */
  text: string;
  sub?: string;
  /** Show the animated AX Tutor icon; it "talks" in time with the voiceover. */
  mascot?: boolean;
  mascotMood?: MascotMood;
  mascotPose?: MascotPose;
};

export type ClipSceneSpec = SceneCommon & {
  type: "clip";
  /** Video path relative to public/, for example "clips/portal.mp4". */
  src: string;
  frame?: "phone" | "browser" | "none";
  title?: string;
  url?: string;
  startFrom?: number;
  /** End scale of the zoom, for example 1.08. 1 turns it off. */
  zoom?: number;
  /** Zoom target inside the clip, [x, y] from 0 to 1. */
  focus?: [number, number];
  /** If set, the zoom is a quick punch-in at this second instead of a slow push-in. */
  zoomAt?: number;
  clipVolume?: number;
  /** Caption the clip's own speech with the transcription provider. */
  transcribe?: boolean;
  /** Show the recording tilted in 3D on a light background (house style for portal recordings). */
  tilt?: boolean;
  /** Gold glow around the element in use. box = [x, y, width, height] as fractions of the clip. */
  glow?: { at: number; for?: number; box: [number, number, number, number] }[];
};

/** A person talking to camera, full screen, with keyword overlays, punch zooms and chips. */
export type PresenterSceneSpec = SceneCommon & {
  type: "presenter";
  /** Video relative to public/. Leave out to use the reel's talk track. */
  src?: string;
  startFrom?: number;
  overlays?: Overlay[];
  /** Punch-in / punch-out: from `at`, hold this scale (1 = full frame). */
  zooms?: { at: number; scale: number }[];
  /** Where the face is, [x, y] from 0 to 1, so zooms stay on it. Default [0.5, 0.35]. */
  focus?: [number, number];
  chips?: Chip[];
  volume?: number;
};

/** The face. A pose picks a fitting one when this is left out. */
export type MascotMood = "talk" | "surprised" | "thinking" | "happy" | "wink" | "sad";
/** Gives the mascot arms and legs and an action. Leave out for the plain floating face. */
export type MascotPose = "idle" | "wave" | "explain" | "shrug" | "thumbsup" | "typing" | "jetpack" | "parachute" | "sign" | "celebrate" | "cursor" | "inspect";
export type MascotProp = "coin" | "slice";
type PartCommon = { /** When the part appears. Default: staggered in order. */ at?: number };
/** Building blocks of an insert, stacked top to bottom. */
export type Part = PartCommon &
  (
    | { part: "pill"; text: string; tone?: Tone }
    /** A 2D label pinned to a spot on the 1080x1920 frame (x, y in pixels), for pointing at something in a 3D film or footage.
     *  `label` is a small heading above the text; `side` puts the chip above (default) or below the spot; `for` seconds, then it leaves. */
    | { part: "tag"; text: string; x: number; y: number; label?: string; tone?: Tone; side?: "up" | "down"; for?: number }
    | { part: "text"; text: string }
    | { part: "table"; title: string; columns?: string[]; rows: string[][]; label?: string; tone?: "blue" | "red"; flagRow?: number }
    | { part: "code"; lines: string[]; highlight?: number | { at: number; line: number }[] }
    | { part: "list"; title?: string; rows: string[][]; states?: { at: number; rows: string[][] }[] }
    | { part: "slider"; labels: string[]; steps: { at: number; to: number }[]; cursor?: boolean }
    | { part: "window"; title: string; tag?: string; parts: Part[] }
    | { part: "row"; parts: Part[] }
    /** `holds` puts a prop in its hand; `enter: "peek"` slides it in from the right edge. */
    | { part: "mascot"; size?: number; mood?: MascotMood; /** Body action; `sign` is the text on the board for pose "sign". */ pose?: MascotPose; sign?: string; holds?: MascotProp; enter?: "peek"; /** Reaction bubbles beside it: an emoji or a word or two, each popping at `at` and staying `for` seconds (default 1.6). */ reacts?: { at: number; text: string; for?: number }[] }
    /** A company mark from public/logos/<name>.svg (single colour; see CREDITS.md there). */
    | { part: "logo"; name: string; size?: number; label?: string }
    /** An attributed news note in our own words and style. Never a copy of the publisher's page. */
    | { part: "news"; source: string; date?: string; text: string }
    /** Two image panels that look different until the second turns round and matches the first. `scan` sweeps a line first; `stamp` slams a label on. */
    | { part: "dupe"; labels?: [string, string]; match?: { at: number; text?: string }; scan?: { at: number }; stamp?: { at: number; text: string } }
    /** A photo or screenshot from public/, with a slow zoom. Use only images you have the right to use. */
    | { part: "image"; src: string; height?: number; caption?: string }
    /** A big number that counts up, for example 5% or $42 BILLION. */
    | { part: "count"; to: number; from?: number; prefix?: string; suffix?: string; decimals?: number; label?: string; tone?: Tone; /** Font size in px. Default fits the text. */ size?: number }
    /** Name chips that drop in one after another. `strike` crosses a name out; `tag` is a small value on the right. */
    | { part: "names"; items: { text: string; at?: number; strike?: boolean; tag?: string; logo?: string }[] }
    /** A shareholder-style list. Every row shows "? ? ?" until `reveal.at`, then all cut to `reveal.cell` and `reveal.text` lands below. */
    | { part: "ledger"; title: string; columns?: [string, string]; rows: string[]; /** Logo names, one per row. */ logos?: string[]; reveal: { at: number; cell: string; text: string; stamp?: string } }
    /** A pie chart whose slice lights up and pulls out. */
    | { part: "pie"; percent: number; label?: string; /** Logo shown in the middle. */ logo?: string; /** When the slice lights up, if later than `at`. */ sliceAt?: number }
    /** Coins fall into the `from` box, then at `turn.at` they arc across into the `to` box instead. */
    | { part: "flow"; from: string; to: string; turn: { at: number } }
  );

/** A motion-graphic cutaway in one of the two house styles. */
export type InsertSceneSpec = SceneCommon & {
  type: "insert";
  look: Look;
  kicker?: string;
  keyword?: string;
  tail?: string;
  tone?: Tone;
  /** "live" adds the moving grid, particles and light sweep. */
  bg?: "plain" | "live";
  parts: Part[];
};

/** Full-screen kinetic words, one beat at a time. */
export type SlamSceneSpec = SceneCommon & {
  type: "slam";
  look?: Look;
  beats: { text: string; at: number; tone?: Tone }[];
  /** "stack" keeps earlier beats on screen, dimmed. "swap" shows one at a time. */
  mode?: "stack" | "swap";
};

/** One stage that builds up: each step lands large, then shrinks onto a shelf when the next arrives. */
export type BuildSceneSpec = SceneCommon & {
  type: "buildup";
  look?: Look;
  kicker?: string;
  steps: { at: number; label?: string; text?: string; logo?: string; tag?: string }[];
  finale?: { at: number; text: string; tone?: Tone };
};

/** Closing brand card: logo, tagline, phone. Text comes from `brand` in reel.config.json. */
export type EndCardSceneSpec = SceneCommon & { type: "endcard" };

export type SceneSpec = TextSceneSpec | ClipSceneSpec | PresenterSceneSpec | InsertSceneSpec | SlamSceneSpec | BuildSceneSpec | EndCardSceneSpec;

export type ReelSpec = {
  id: string;
  voice?: VoiceSpec;
  theme?: Partial<Theme>;
  /** false = no captions. "plain" = sentence captions (house style). "words" = word-by-word highlight.
   *  "whisper" = "words" with timings measured by the transcription provider. Default from reel.config.json. */
  captions?: boolean | "plain" | "words" | "whisper";
  /** How word-by-word captions are drawn: house (accent colour), pill (a chip per word), box (selection box on the
   *  spoken word) or bold (outlined capitals). Default house. */
  captionStyle?: CaptionStyle;
  music?: { src: string; volume?: number };
  /** The presenter's talk video (relative to public/). Scenes with from/to cut from it and its
   *  sound runs under inserts, so the talk is continuous while the picture cuts away. */
  track?: string;
  /** Captions for the talk track, in track seconds. Leave out to transcribe it automatically. */
  subtitles?: Line[];
  scenes: SceneSpec[];
};

export type CaptionStyle = "house" | "pill" | "box" | "bold";
export type Brand = { tagline: string; phone?: string; site?: string };

export type ResolvedScene = SceneSpec & {
  seconds: number;
  /** Synthetic voiceover file relative to public/. */
  audio?: string;
  audioLead: number;
  /** Talk-track sound to play under a cutaway. */
  trackAudio?: { src: string; startFrom: number };
  words: Word[];
  lines?: Line[];
  clipWidth?: number;
  clipHeight?: number;
};

export type ReelProps = {
  theme: Theme;
  brand: Brand;
  captions: false | "plain" | "words";
  captionStyle?: CaptionStyle;
  progressBar: boolean;
  music?: { src: string; volume?: number };
  scenes: ResolvedScene[];
};

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

export const DEFAULT_THEME: Theme = { bg: "#0B1020", bg2: "#1B1445", accent: "#8B7BFF", text: "#FFFFFF", muted: "#A9B0C7" };
export const DEFAULT_BRAND: Brand = { tagline: "" };

export const sceneFrames = (s: { seconds: number }) => Math.max(1, Math.round(s.seconds * FPS));
