import { spawnSync, type SpawnSyncOptions } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";

export const ROOT = path.resolve(import.meta.dirname, "../..");
export const PUBLIC = path.join(ROOT, "public");
export const fromRoot = (...p: string[]) => path.join(ROOT, ...p);

const isWin = process.platform === "win32";
const found = new Map<string, string | null>();

let saved: string[] | null = null;
/** Windows: the PATH saved for the user and machine, which can be newer than this shell's PATH. */
function savedPathDirs(): string[] {
  if (saved) return saved;
  saved = [];
  if (isWin) {
    const r = spawnSync("powershell", ["-NoProfile", "-NonInteractive", "-Command", "[Environment]::GetEnvironmentVariable('Path','User') + ';' + [Environment]::GetEnvironmentVariable('Path','Machine')"], { encoding: "utf8" });
    if (r.status === 0) saved = r.stdout.trim().split(";").filter(Boolean);
  }
  return saved;
}

/** Full path of a command-line tool, or null. Also looks where winget and uv put things,
 *  because a freshly installed tool is not on PATH until the shell restarts. */
export function find(name: string): string | null {
  if (found.has(name)) return found.get(name)!;
  const exe = isWin ? `${name}.exe` : name;
  const probe = spawnSync(isWin ? "where.exe" : "which", [name], { encoding: "utf8" });
  let hit: string | null = probe.status === 0 ? probe.stdout.split(/\r?\n/)[0].trim() : null;
  if (!hit) {
    const home = process.env.USERPROFILE ?? process.env.HOME ?? "";
    const guesses = [
      ...savedPathDirs().map((d) => path.join(d, exe)),
      path.join(process.env.LOCALAPPDATA ?? "", "Microsoft", "WinGet", "Links", exe),
      path.join(home, ".local", "bin", exe),
      path.join("/opt/homebrew/bin", exe),
      path.join("/usr/local/bin", exe),
    ];
    hit = guesses.find((g) => existsSync(g)) ?? null;
  }
  found.set(name, hit);
  return hit;
}

export function bin(name: string): string {
  const hit = find(name);
  if (!hit) throw new Error(`"${name}" is not installed. Run setup.ps1, then "npm run doctor".`);
  return hit;
}

/** Run a tool and return its stdout. Throws with the end of stderr if it fails. */
export function run(name: string, args: string[], opts: SpawnSyncOptions = {}): string {
  const r = spawnSync(bin(name), args, { encoding: "utf8", maxBuffer: 256 * 1024 * 1024, ...opts });
  if (r.status !== 0) {
    const err = String(r.stderr ?? r.error ?? "").trim().split(/\r?\n/).slice(-12).join("\n");
    throw new Error(`${name} failed (exit ${r.status}):\n${err}`);
  }
  return String(r.stdout ?? "");
}

export const ffmpeg = (args: string[]) => run("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", ...args]);

export type Probe = { duration: number; width?: number; height?: number; hasAudio: boolean };

export function probe(file: string): Probe {
  const out = run("ffprobe", ["-v", "error", "-show_entries", "format=duration:stream=codec_type,width,height", "-of", "json", file]);
  const j = JSON.parse(out) as { format: { duration: string }; streams: { codec_type: string; width?: number; height?: number }[] };
  const v = j.streams.find((s) => s.codec_type === "video");
  return { duration: Number(j.format.duration), width: v?.width, height: v?.height, hasAudio: j.streams.some((s) => s.codec_type === "audio") };
}

/** Run one of the Python helpers in scripts/py through uv (dependencies are declared inside each file). */
export const py = (script: string, args: string[]) => run("uv", ["run", "--quiet", fromRoot("scripts", "py", script), ...args]);

/** Read "--flag value" and bare arguments from the command line. */
export function parseArgs(argv = process.argv.slice(2)) {
  const flags: Record<string, string> = {};
  const rest: string[] = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const next = argv[i + 1];
      if (next === undefined || next.startsWith("--")) flags[a.slice(2)] = "true";
      else flags[a.slice(2)] = argv[++i];
    } else rest.push(a);
  }
  return { flags, rest };
}
