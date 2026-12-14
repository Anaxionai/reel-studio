// Try a voice without building a reel:
//   npm run voice -- "Text to speak" [--provider kokoro] [--voice af_heart] [--model eleven_v3] [--speed 1.1] [--out out/test]
import { mkdirSync } from "node:fs";
import path from "node:path";
import { loadConfig } from "./lib/config";
import { fromRoot, parseArgs, probe } from "./lib/tools";
import { pickTts } from "./providers/tts";

const { flags, rest } = parseArgs();
const text = rest.join(" ");
if (!text) throw new Error('Usage: npm run voice -- "Text to speak" [--provider <name>] [--voice <voice>]');

const overrides: Record<string, unknown> = {};
for (const k of ["voice", "model", "speed", "language"]) if (flags[k]) overrides[k] = flags[k];
const picked = pickTts(loadConfig(), flags.provider, overrides);
mkdirSync(fromRoot("out"), { recursive: true });
const out = path.resolve(`${flags.out ?? fromRoot("out", `voice-${picked.provider.name}`)}.${picked.provider.ext}`);
await picked.provider.synth(text, out, picked.settings);
console.log(`${picked.provider.name} (${picked.provider.tier}) -> ${out}  ${probe(out).duration.toFixed(2)} s`);
