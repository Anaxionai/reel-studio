// Check that this machine can build reels:  npm run doctor
import { existsSync } from "node:fs";
import { loadConfig } from "./lib/config";
import { findBlender } from "./film";
import { find, fromRoot } from "./lib/tools";
import { sttProviders } from "./providers/stt";
import { ttsProviders } from "./providers/tts";

const config = loadConfig();
let missing = 0;
const line = (ok: boolean, name: string, note: string) => console.log(`  ${ok ? "ok  " : "MISS"}  ${name.padEnd(14)} ${note}`);

console.log("Tools");
for (const [tool, why, required] of [
  ["ffmpeg", "clip prep, contact sheets, screen capture", true],
  ["ffprobe", "reading clip length and size", true],
  ["uv", "runs the Python helpers (Kokoro voice, Whisper)", true],
  ["auto-editor", "silence removal (npm run prep -- silence)", false],
] as const) {
  const hit = find(tool);
  if (!hit && required) missing++;
  line(Boolean(hit), tool, hit ?? `not found: ${why}`);
}
line(Boolean(findBlender()), "blender", findBlender() ?? "not found: 3D films (npm run film). winget install BlenderFoundation.Blender");
line(existsSync(fromRoot("node_modules", "remotion")), "remotion", "video renderer (npm install)");
line(existsSync(fromRoot("node_modules", "playwright")), "playwright", "website recording (npm install, then npx playwright install chromium)");

console.log("\nVoice providers  (default: " + config.tts.default + ", then " + (config.tts.fallback.join(", ") || "nothing") + ")");
for (const p of ttsProviders) {
  const reason = p.unavailable(config.tts.providers[p.name] ?? {});
  line(!reason, p.name, `${p.tier}${reason ? `: ${reason}` : ""}`);
}

console.log("\nTranscription providers  (default: " + config.stt.default + ")");
for (const p of sttProviders) {
  const reason = p.unavailable(config.stt.providers[p.name] ?? {});
  line(!reason, p.name, `${p.tier}${reason ? `: ${reason}` : ""}`);
}

if (missing) {
  console.log(`\n${missing} required tool(s) missing. Run setup.ps1.`);
  process.exit(1);
}
console.log("\nReady. Try: npm run make -- demo");
