// Generate a background clip or still with Higgsfield and save it under public/bg/, ready for a scene's
// "backdrop". Each run costs money from your Higgsfield API balance (see console.higgsfield.ai for rates).
//   npm run bg -- "slow drifting blue data particles, dark, cinematic" --out ai-particles
//   npm run bg -- "the White House at dusk, wide shot" --out whitehouse --kind image
//   npm run bg -- "slow push in" --out move --image public/bg/whitehouse.png     (animate a still)
// Flags: --kind video|image (default video), --seconds 5|10, --model <api path>, --image <file to animate>
// Keys: HF_API_KEY_ID and HF_API_KEY_SECRET in .env. Clips come back vertical (9:16) and silent.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import "./lib/config"; // loads .env
import { PUBLIC, parseArgs, probe } from "./lib/tools";

const API = "https://api.higgsfield.ai";
const MODELS = {
  image: "z-image/turbo",
  video: "kling-video/v2.6/pro/text-to-video",
  animate: "kling-video/v2.6/pro/image-to-video",
};

const { flags, rest } = parseArgs();
const prompt = rest.join(" ");
if (!prompt || !flags.out) throw new Error('Usage: npm run bg -- "what to show" --out <name> [--kind video|image] [--seconds 5|10] [--image <file>]');
const id = process.env.HF_API_KEY_ID?.trim();
const secret = process.env.HF_API_KEY_SECRET?.trim();
if (!id || !secret) throw new Error("HF_API_KEY_ID and HF_API_KEY_SECRET are not set in .env (create them at console.higgsfield.ai).");
const auth = { Authorization: `Key ${id}:${secret}` };

const call = async (url: string, init: RequestInit = {}) => {
  const res = await fetch(url, { ...init, headers: { ...auth, "content-type": "application/json", ...init.headers } });
  if (!res.ok) throw new Error(`Higgsfield ${res.status}: ${(await res.text()).slice(0, 400)}`);
  return (await res.json()) as Record<string, any>;
};

/** Upload a local still so the video model can read it. The upload URL is presigned: no credentials go to it. */
const upload = async (file: string) => {
  const ext = path.extname(file).toLowerCase();
  const type = ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "image/jpeg";
  const slot = await call(`${API}/files/generate-upload-url`, { method: "POST", body: JSON.stringify({ content_type: type }) });
  const put = await fetch(slot.upload_url, { method: "PUT", headers: slot.upload_headers ?? { "content-type": type }, body: readFileSync(file) });
  if (!put.ok) throw new Error(`Upload failed: ${put.status}`);
  return slot.public_url as string;
};

const kind = flags.image ? "animate" : flags.kind === "image" ? "image" : "video";
const model = flags.model ?? MODELS[kind];
const input: Record<string, unknown> =
  kind === "image"
    ? { prompt, aspect_ratio: "9:16" }
    : { prompt, aspect_ratio: "9:16", duration: Number(flags.seconds ?? 5), sound: "off", ...(flags.image ? { image_url: await upload(path.resolve(flags.image)) } : {}) };

console.log(`  ${model}: submitting`);
const job = await call(`${API}/${model}`, { method: "POST", body: JSON.stringify(input) });
let state = job;
const started = Date.now();
while (!["completed", "failed", "nsfw", "canceled"].includes(state.status)) {
  if (Date.now() - started > 15 * 60_000) throw new Error(`Still ${state.status} after 15 minutes. Request ${job.request_id}: check console.higgsfield.ai.`);
  await new Promise((r) => setTimeout(r, 5000));
  state = await call(job.status_url ?? `${API}/requests/${job.request_id}/status`);
}
if (state.status !== "completed") throw new Error(`Generation ${state.status} (not charged). ${JSON.stringify(state.error ?? "").slice(0, 300)}`);

const url: string | undefined = state.video?.url ?? state.images?.[0]?.url;
if (!url) throw new Error(`Completed, but no file URL in the answer: ${JSON.stringify(state).slice(0, 300)}`);
const ext = state.video ? "mp4" : path.extname(new URL(url).pathname).slice(1) || "png";
mkdirSync(path.join(PUBLIC, "bg"), { recursive: true });
const out = path.join(PUBLIC, "bg", `${flags.out}.${ext}`);
writeFileSync(out, Buffer.from(await (await fetch(url)).arrayBuffer())); // the result URL is public for 7 days: no credentials sent
const info = state.video ? probe(out) : null;
console.log(`  saved public/bg/${flags.out}.${ext}${info ? `  (${info.width}x${info.height}, ${info.duration.toFixed(1)} s)` : ""}`);
console.log(`  use it in a scene:  "backdrop": { "src": "bg/${flags.out}.${ext}" }`);
