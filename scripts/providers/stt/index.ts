import { readFileSync } from "node:fs";
import { keyFor, type Config } from "../../lib/config";
import { find, py } from "../../lib/tools";
import type { Word } from "../../../src/types";
import type { SttProvider } from "../types";

// Whisper on this machine (faster-whisper). Free, offline. First run downloads the model.
const whisper: SttProvider = {
  name: "whisper",
  tier: "free",
  unavailable: () => (find("uv") ? null : "uv is not installed"),
  async transcribe(file, settings) {
    const language = settings.language ? ["--language", String(settings.language)] : [];
    return JSON.parse(py("transcribe.py", [file, "--model", settings.model ?? "base", ...language])) as Word[];
  },
};

// Deepgram speech-to-text (paid, with free starting credit). Faster and more accurate on long clips.
const deepgram: SttProvider = {
  name: "deepgram",
  tier: "paid",
  unavailable: (s) => (keyFor(s, "DEEPGRAM_API_KEY") ? null : "DEEPGRAM_API_KEY is not set in .env"),
  async transcribe(file, settings) {
    const res = await fetch(`https://api.deepgram.com/v1/listen?model=${settings.model ?? "nova-3"}&punctuate=true${settings.language ? `&language=${settings.language}` : ""}`, {
      method: "POST",
      headers: { authorization: `Token ${keyFor(settings, "DEEPGRAM_API_KEY")}`, "content-type": "application/octet-stream" },
      body: readFileSync(file),
    });
    if (!res.ok) throw new Error(`Deepgram ${res.status}: ${(await res.text()).slice(0, 300)}`);
    const j = (await res.json()) as { results: { channels: { alternatives: { words: { punctuated_word?: string; word: string; start: number; end: number }[] }[] }[] } };
    return j.results.channels[0].alternatives[0].words.map((w) => ({ text: w.punctuated_word ?? w.word, start: w.start, end: w.end }));
  },
};

// To add a transcription service: add an SttProvider to this list and a block under stt.providers.
export const sttProviders: SttProvider[] = [whisper, deepgram];

export async function transcribe(config: Config, file: string): Promise<Word[]> {
  const provider = sttProviders.find((p) => p.name === config.stt.default);
  if (!provider) throw new Error(`Unknown transcription provider "${config.stt.default}"`);
  const settings = config.stt.providers[provider.name] ?? {};
  const reason = provider.unavailable(settings);
  if (reason) throw new Error(`Transcription provider ${provider.name} is not usable: ${reason}`);
  return provider.transcribe(file, settings);
}
