import type { Config, ProviderSettings } from "../../lib/config";
import type { TtsProvider } from "../types";
import { deepgram } from "./deepgram";
import { elevenlabs } from "./elevenlabs";
import { gemini } from "./gemini";
import { kokoro } from "./kokoro";
import { sarvam } from "./sarvam";
import { windows } from "./windows";

// To add a voice service: write one file exporting a TtsProvider, add it to this list,
// and give it a block under tts.providers in reel.config.json.
export const ttsProviders: TtsProvider[] = [kokoro, windows, elevenlabs, deepgram, sarvam, gemini];

export type PickedTts = { provider: TtsProvider; settings: ProviderSettings };

/** The requested provider if it is usable, otherwise the first usable fallback. */
export function pickTts(config: Config, wanted?: string, overrides: ProviderSettings = {}): PickedTts {
  const order = [wanted ?? config.tts.default, ...config.tts.fallback];
  const skipped: string[] = [];
  for (const name of order) {
    const provider = ttsProviders.find((p) => p.name === name);
    if (!provider) throw new Error(`Unknown voice provider "${name}". Known: ${ttsProviders.map((p) => p.name).join(", ")}`);
    const settings = { ...config.tts.providers[name], ...(name === order[0] ? overrides : {}) };
    const reason = provider.unavailable(settings);
    if (!reason) {
      if (skipped.length) console.warn(`  voice: using ${name} (${skipped.join("; ")})`);
      return { provider, settings };
    }
    skipped.push(`${name}: ${reason}`);
  }
  throw new Error(`No voice provider is usable.\n  ${skipped.join("\n  ")}`);
}
