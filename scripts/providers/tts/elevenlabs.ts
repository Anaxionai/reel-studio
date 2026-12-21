import { writeFileSync } from "node:fs";
import { keyFor } from "../../lib/config";
import type { Word } from "../../../src/types";
import type { TtsProvider } from "../types";

// ElevenLabs (paid, has a small free tier). Returns exact timings, so captions need no alignment.
type Alignment = { characters: string[]; character_start_times_seconds: number[]; character_end_times_seconds: number[] };

const toWords = (a: Alignment): Word[] => {
  const words: Word[] = [];
  let cur: Word | null = null;
  a.characters.forEach((ch, i) => {
    if (/\s/.test(ch)) {
      if (cur) words.push(cur);
      cur = null;
    } else if (cur) {
      cur.text += ch;
      cur.end = a.character_end_times_seconds[i];
    } else {
      cur = { text: ch, start: a.character_start_times_seconds[i], end: a.character_end_times_seconds[i] };
    }
  });
  if (cur) words.push(cur);
  return words;
};

export const elevenlabs: TtsProvider = {
  name: "elevenlabs",
  tier: "paid",
  ext: "mp3",
  unavailable: (s) => (keyFor(s, "ELEVENLABS_API_KEY") ? (s.voice ? null : "no voice id set (tts.providers.elevenlabs.voice)") : "ELEVENLABS_API_KEY is not set in .env"),
  async synth(text, outFile, settings) {
    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${settings.voice}/with-timestamps?output_format=mp3_44100_128`, {
      method: "POST",
      headers: { "xi-api-key": keyFor(settings, "ELEVENLABS_API_KEY")!, "content-type": "application/json" },
      // `speed` (0.7 to 1.2) is optional; Malayalam needs model eleven_v3 or newer.
      body: JSON.stringify({ text, model_id: settings.model ?? "eleven_multilingual_v2", ...(settings.speed ? { voice_settings: { speed: Number(settings.speed) } } : {}) }),
    });
    if (!res.ok) throw new Error(`ElevenLabs ${res.status}: ${(await res.text()).slice(0, 300)}`);
    const j = (await res.json()) as { audio_base64: string; alignment?: Alignment };
    writeFileSync(outFile, Buffer.from(j.audio_base64, "base64"));
    return { words: j.alignment ? toWords(j.alignment) : undefined };
  },
};
