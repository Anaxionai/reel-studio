import { existsSync, writeFileSync, rmSync } from "node:fs";
import path from "node:path";
import { find, fromRoot, py } from "../../lib/tools";
import type { TtsProvider } from "../types";

// Kokoro v1.0: a local neural voice. Free, offline, natural sounding. The default.
// Model files live in models/kokoro (setup.ps1 downloads them).
const dir = (s: Record<string, unknown>) => fromRoot(String(s.modelDir ?? "models/kokoro"));

export const kokoro: TtsProvider = {
  name: "kokoro",
  tier: "free",
  ext: "wav",
  unavailable(settings) {
    if (!find("uv")) return "uv is not installed";
    if (!existsSync(path.join(dir(settings), "kokoro-v1.0.onnx"))) return "model files are missing from models/kokoro (run setup.ps1)";
    return null;
  },
  async synth(text, outFile, settings) {
    const textFile = `${outFile}.txt`;
    writeFileSync(textFile, text, "utf8");
    try {
      py("kokoro_tts.py", ["--text-file", textFile, "--out", outFile, "--model-dir", dir(settings), "--voice", settings.voice ?? "af_heart", "--speed", String(settings.speed ?? 1)]);
    } finally {
      rmSync(textFile, { force: true });
    }
    return {};
  },
};
