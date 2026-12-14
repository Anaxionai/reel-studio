import { existsSync, readFileSync } from "node:fs";
import dotenv from "dotenv";
import { DEFAULT_BRAND, DEFAULT_THEME, type Brand, type Theme } from "../../src/types";
import { fromRoot } from "./tools";

dotenv.config({ path: fromRoot(".env"), quiet: true });

/** Settings for one provider. `keyEnv` names the .env variable that holds its API key. */
export type ProviderSettings = { keyEnv?: string; voice?: string; model?: string; [k: string]: unknown };

export type Config = {
  theme: Theme;
  brand: Brand;
  /** Caption style when a reel does not choose: "plain" sentences or "words" highlight. */
  captions: "plain" | "words";
  progressBar: boolean;
  tts: { default: string; fallback: string[]; providers: Record<string, ProviderSettings> };
  stt: { default: string; providers: Record<string, ProviderSettings> };
};

const DEFAULTS: Config = {
  theme: DEFAULT_THEME,
  brand: DEFAULT_BRAND,
  captions: "words",
  progressBar: false,
  tts: { default: "windows", fallback: [], providers: {} },
  stt: { default: "whisper", providers: {} },
};

export function loadConfig(): Config {
  const file = fromRoot("reel.config.json");
  const user = existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as Partial<Config>) : {};
  return {
    theme: { ...DEFAULTS.theme, ...user.theme },
    brand: { ...DEFAULTS.brand, ...user.brand },
    captions: user.captions ?? DEFAULTS.captions,
    progressBar: user.progressBar ?? DEFAULTS.progressBar,
    tts: { ...DEFAULTS.tts, ...user.tts },
    stt: { ...DEFAULTS.stt, ...user.stt },
  };
}

/** The API key for a provider, read from .env. Never put keys in reel.config.json. */
export const keyFor = (s: ProviderSettings | undefined, fallbackEnv: string) => process.env[s?.keyEnv ?? fallbackEnv]?.trim() || undefined;
