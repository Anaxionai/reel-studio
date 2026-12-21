import { writeFileSync } from "node:fs";
import { keyFor } from "../../lib/config";
import type { TtsProvider } from "../types";

// Google Gemini text-to-speech (paid, with a free tier). Speaks Malayalam and mixed Malayalam-English;
// the language is detected from the text, so write Malayalam words in Malayalam script.
// It returns no word timings, so captions are timed by estimate (or set "captions": "whisper").
// Settings: voice = a prebuilt voice (Kore, Puck, Zephyr, Charon, Fenrir, ...), model = gemini-3.8-flash-tts |
// gemini-3.8-flash-lite-tts, style = a short direction such as "energetic explainer, quick pace".
// API shape read from the Gemini speech-generation docs on 21 Dec 2026 (Interactions API, v1beta).
type Step = { type: string; content?: { type: string; data?: string }[] };

export const gemini: TtsProvider = {
  name: "gemini",
  tier: "paid",
  ext: "wav",
  unavailable: (s) => (keyFor(s, "GEMINI_API_KEY") ? null : "GEMINI_API_KEY is not set in .env"),
  async synth(text, outFile, settings) {
    const res = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
      method: "POST",
      headers: { "x-goog-api-key": keyFor(settings, "GEMINI_API_KEY")!, "content-type": "application/json" },
      body: JSON.stringify({
        model: settings.model ?? "gemini-3.8-flash-tts",
        input: [{ type: "user_input", content: [{ type: "text", text, ...(settings.style ? { annotations: [{ type: "speech_metadata", style: settings.style }] } : {}) }] }],
        response_format: { type: "audio" },
        generation_config: { speech_config: [{ voice: settings.voice || "Kore" }] },
      }),
    });
    if (!res.ok) throw new Error(`Gemini ${res.status}: ${(await res.text()).slice(0, 400)}`);
    const j = (await res.json()) as { steps?: Step[] };
    const audio = (j.steps ?? []).filter((s) => s.type === "model_output").flatMap((s) => s.content ?? []).find((c) => c.type === "audio" && c.data);
    if (!audio?.data) throw new Error(`Gemini returned no audio: ${JSON.stringify(j).slice(0, 300)}`);
    writeFileSync(outFile, Buffer.from(audio.data, "base64")); // a WAV file: 24 kHz, mono, 16-bit
    return {};
  },
};
