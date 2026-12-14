import { spawnSync } from "node:child_process";
import type { TtsProvider } from "../types";

// Built-in Windows voices (System.Speech). Free, offline, robotic. Last-resort fallback.
const SCRIPT = [
  "Add-Type -AssemblyName System.Speech",
  "$s = New-Object System.Speech.Synthesis.SpeechSynthesizer",
  "if ($env:TTS_VOICE) { $s.SelectVoice($env:TTS_VOICE) }",
  "$s.Rate = [int]$env:TTS_RATE",
  "$s.SetOutputToWaveFile($env:TTS_OUT)",
  "$s.Speak($env:TTS_TEXT)",
  "$s.Dispose()",
].join("; ");

export const windows: TtsProvider = {
  name: "windows",
  tier: "free",
  ext: "wav",
  unavailable: () => (process.platform === "win32" ? null : "only works on Windows"),
  async synth(text, outFile, settings) {
    const r = spawnSync("powershell", ["-NoProfile", "-NonInteractive", "-Command", SCRIPT], {
      encoding: "utf8",
      env: { ...process.env, TTS_TEXT: text, TTS_OUT: outFile, TTS_VOICE: settings.voice ?? "", TTS_RATE: String(settings.rate ?? 0) },
    });
    if (r.status !== 0) throw new Error(`Windows speech failed: ${r.stderr}`);
    return {};
  },
};
