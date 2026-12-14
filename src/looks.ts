import { loadFont as loadJakarta } from "@remotion/google-fonts/PlusJakartaSans";
import { loadFont as loadMalayalam } from "@remotion/google-fonts/AnekMalayalam";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import type { Look, Tone } from "./types";

// House colours and fonts (docs/STYLE.md). Change the look here, not inside components.
const jakarta = loadJakarta("normal", { weights: ["500", "700", "800"], subsets: ["latin"] });
const malayalam = loadMalayalam("normal", { weights: ["500", "700", "800"], subsets: ["malayalam"] });
const mono = loadMono("normal", { weights: ["500", "700"], subsets: ["latin"] });

/** Latin text uses the brand font; Malayalam glyphs fall through to Anek Malayalam. */
export const FONT = `${jakarta.fontFamily}, ${malayalam.fontFamily}, sans-serif`;
export const MONO = `${mono.fontFamily}, monospace`;

export const TONE: Record<Tone, string> = { lime: "#D8F01E", red: "#F0201C", blue: "#1D4ED8", white: "#FFFFFF" };
export const BRAND_BLUE = "#1EB9FE";
export const GOLD = "#F5C542";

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
    background: "radial-gradient(1200px 900px at 20% 0%, #EDE7FF 0%, transparent 60%), radial-gradient(1100px 900px at 100% 100%, #E3EEFF 0%, transparent 60%), #FBFBFD",
    ink: "#14161B",
    muted: "#6B7280",
    card: "#FFFFFF",
    cardBorder: "rgba(20,22,27,0.06)",
    cardShadow: "0 30px 80px rgba(60,50,120,0.16), 0 4px 14px rgba(60,50,120,0.08)",
    rowTints: ["#E3EAFF", "#EEE5FF", "#DDF3EA"],
    codeBg: "#171A22",
    codeInk: "#E6E9F0",
    codeHighlight: "rgba(30,185,254,0.18)",
    keyword: "red",
    toneFix: { lime: "#1D4ED8", white: "#14161B" },
  },
  dark: {
    background: "radial-gradient(1100px 1000px at 50% 30%, rgba(24,80,255,0.34) 0%, transparent 62%), #05070B",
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
