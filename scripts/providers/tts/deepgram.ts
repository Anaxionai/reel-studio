import { writeFileSync } from "node:fs";
import { keyFor } from "../../lib/config";
import type { TtsProvider } from "../types";

// Deepgram Aura text-to-speech (paid, with free starting credit). `voice` is the model name.
export const deepgram: TtsProvider = {
  name: "deepgram",
  tier: "paid",
  ext: "mp3",
  unavailable: (s) => (keyFor(s, "DEEPGRAM_API_KEY") ? null : "DEEPGRAM_API_KEY is not set in .env"),
  async synth(text, outFile, settings) {
    const model = settings.voice ?? "aura-2-thalia-en";
    const res = await fetch(`https://api.deepgram.com/v1/speak?model=${encodeURIComponent(model)}&encoding=mp3`, {
      method: "POST",
      headers: { authorization: `Token ${keyFor(settings, "DEEPGRAM_API_KEY")}`, "content-type": "application/json" },
      body: JSON.stringify({ text }),
    });
    if (!res.ok) throw new Error(`Deepgram ${res.status}: ${(await res.text()).slice(0, 300)}`);
    writeFileSync(outFile, Buffer.from(await res.arrayBuffer()));
    return {};
  },
};
