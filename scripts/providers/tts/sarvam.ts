import { writeFileSync } from "node:fs";
import { keyFor } from "../../lib/config";
import type { TtsProvider } from "../types";

// Sarvam AI "Bulbul" (paid, small free credit). Built for Indian languages and for English words mixed in.
// Write Indian-language words in their own script: romanised text sounds worse.
// It returns no word timings, so set "captions": "whisper" in the reel to time captions from the audio.
// Settings: voice = speaker (v3: shubh, priya, kavitha, ...; v4-flash: persona ids such as ritu_en_reels),
// model = bulbul:v3 | bulbul:v4-flash, language = ml-IN | en-IN | hi-IN ..., speed = pace 0.5 to 2.0.
const MAX_CHARS = 2500;

export const sarvam: TtsProvider = {
  name: "sarvam",
  tier: "paid",
  ext: "mp3",
  unavailable: (s) => (keyFor(s, "SARVAM_API_KEY") ? null : "SARVAM_API_KEY is not set in .env"),
  async synth(text, outFile, settings) {
    if (text.length > MAX_CHARS) throw new Error(`Sarvam takes at most ${MAX_CHARS} characters per line (this one has ${text.length}). Split the line.`);
    const res = await fetch("https://api.sarvam.ai/text-to-speech", {
      method: "POST",
      headers: { "api-subscription-key": keyFor(settings, "SARVAM_API_KEY")!, "content-type": "application/json" },
      body: JSON.stringify({
        text,
        language_code: settings.language ?? "ml-IN",
        model: settings.model ?? "bulbul:v3",
        ...(settings.voice ? { speaker: settings.voice } : {}),
        ...(settings.speed ? { pace: Number(settings.speed) } : {}),
        enable_preprocessing: settings.preprocessing ?? true,
        output_audio_codec: "mp3",
        speech_sample_rate: 44100,
      }),
    });
    if (!res.ok) throw new Error(`Sarvam ${res.status}: ${(await res.text()).slice(0, 400)}`);
    const j = (await res.json()) as { audios: string[] };
    writeFileSync(outFile, Buffer.from(j.audios.join(""), "base64"));
    return {};
  },
};
