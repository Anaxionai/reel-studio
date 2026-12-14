import { loadFont as loadJakarta } from "@remotion/google-fonts/PlusJakartaSans";
import { loadFont as loadMalayalam } from "@remotion/google-fonts/AnekMalayalam";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { loadFont as loadInterTight } from "@remotion/google-fonts/InterTight";
import type { Look, Tone } from "./types";

// House colours and fonts. Values follow the house pipeline's brand tokens (anaxion-motion src/brand.ts,
// read from anaxionai.com) and its reel caption palette (anaxion-reel-mg reel-style.md).
// Change the look here, not inside components.
const jakarta = loadJakarta("normal", { weights: ["500", "700", "800"], subsets: ["latin"] });
const malayalam = loadMalayalam("normal", { weights: ["500", "700", "800"], subsets: ["malayalam"] });
const mono = loadMono("normal", { weights: ["500", "700"], subsets: ["latin"] });
const interTight = loadInterTight("normal", { weights: ["800"], subsets: ["latin"] });

/** Latin text uses the brand font; Malayalam glyphs fall through to Anek Malayalam. */
export const FONT = `${jakarta.fontFamily}, ${malayalam.fontFamily}, sans-serif`;
export const MONO = `${mono.fontFamily}, monospace`;
/** The hero keyword face: Inter Tight 800 at -0.055em. */
export const KEYWORD_FONT = `${interTight.fontFamily}, ${malayalam.fontFamily}, sans-serif`;

export const TONE: Record<Tone, string> = { lime: "#D8FC0C", red: "#E40000", blue: "#1B44E0", white: "#FFFFFF" };
export const BRAND_BLUE = "#1EB9FE";
export const GOLD = "#FCCC6C";

export type Palette = {
  background: string;
  ink: string;
  muted: string;
  card: string;
  cardBorder: string;
  cardShadow: string;
  rowTints: string[];
  codeBg: string;
  codeInk: string;
  codeHighlight: string;
  /** Keyword tone used when a scene does not name one. */
  keyword: Tone;
  /** Lime is unreadable on white, so the light look swaps it. */
  toneFix: Partial<Record<Tone, string>>;
};

export const LOOKS: Record<Look, Palette> = {
  light: {
    background: "radial-gradient(1200px 900px at 20% 0%, #EDE7FF 0%, transparent 60%), radial-gradient(1100px 900px at 100% 100%, #E3EEFF 0%, transparent 60%), #FAFAF8",
    ink: "#111214",
    muted: "#8A8D93",
    card: "#FFFFFF",
    cardBorder: "rgba(20,22,27,0.06)",
    cardShadow: "0 30px 80px rgba(60,50,120,0.16), 0 4px 14px rgba(60,50,120,0.08)",
    rowTints: ["#E3EAFF", "#EEE5FF", "#DDF3EA"],
    codeBg: "#171A22",
    codeInk: "#E6E9F0",
    codeHighlight: "rgba(30,185,254,0.18)",
    keyword: "red",
    toneFix: { lime: "#1B44E0", white: "#111214" },
  },
  dark: {
    background: "radial-gradient(1100px 1000px at 50% 30%, rgba(27,68,224,0.36) 0%, transparent 62%), #0A0A0A",
    ink: "#FFFFFF",
    muted: "#9AA3B2",
    card: "#10131A",
    cardBorder: "rgba(255,255,255,0.09)",
    cardShadow: "0 40px 120px rgba(0,0,0,0.6)",
    rowTints: ["rgba(255,255,255,0.07)", "rgba(255,255,255,0.03)"],
    codeBg: "#0A0C11",
    codeInk: "#D7DCE6",
    codeHighlight: "rgba(30,185,254,0.20)",
    keyword: "lime",
    toneFix: {},
  },
};

export const toneColour = (tone: Tone, look: Look) => LOOKS[look].toneFix[tone] ?? TONE[tone];
