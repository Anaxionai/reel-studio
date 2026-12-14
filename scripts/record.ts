// Record a website or the screen into public/clips/ for use as a "clip" scene.
//
//   Browser page (clean, no browser chrome; the reel adds a phone or browser frame):
//     npm run record -- web --url https://example.com --out portal-home [--mobile] [--steps recordings/x.json] [--auth recordings/auth.json]
//   Sign in once by hand and save the session for later recordings (passwords never touch a script):
//     npm run record -- login --url https://example.com/login --auth recordings/auth.json
//   Whole screen, or one window by its title (shows the real browser, taskbar and all):
//     npm run record -- screen --out demo --seconds 20 [--window "Window title"]
//
// Steps file: a JSON list, run in order. Each item is one of
//   {"wait": 800} {"goto": "url"} {"click": "selector"} {"hover": "selector"}
//   {"type": ["selector", "text"]} {"scroll": 600} {"press": "Enter"}
import { existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import path from "node:path";
import { chromium, type Page } from "playwright";
import { PUBLIC, ffmpeg, fromRoot, parseArgs } from "./lib/tools";

type Step = { wait?: number; goto?: string; click?: string; hover?: string; type?: [string, string]; scroll?: number; press?: string };

const { flags, rest } = parseArgs();
const mode = rest[0];
const outFile = () => {
  if (!flags.out) throw new Error("Missing --out <name>");
  mkdirSync(path.join(PUBLIC, "clips"), { recursive: true });
  return path.join(PUBLIC, "clips", `${flags.out.replace(/\.mp4$/, "")}.mp4`);
};
const toMp4 = ["-c:v", "libx264", "-crf", "16", "-preset", "medium", "-pix_fmt", "yuv420p", "-r", "30", "-an"];

async function runSteps(page: Page, steps: Step[]) {
  for (const s of steps) {
    if (s.goto) await page.goto(s.goto, { waitUntil: "networkidle" });
    if (s.click) await page.click(s.click);
    if (s.hover) await page.hover(s.hover);
    if (s.type) await page.locator(s.type[0]).pressSequentially(s.type[1], { delay: 60 });
    if (s.press) await page.keyboard.press(s.press);
    if (s.scroll) await page.evaluate((y) => window.scrollBy({ top: y, behavior: "smooth" }), s.scroll);
    await page.waitForTimeout(s.wait ?? 600);
  }
}

if (mode === "web") {
  if (!flags.url) throw new Error("Missing --url");
  const out = outFile();
  const size = flags.mobile ? { width: 540, height: 960 } : { width: 1280, height: 800 };
  const tmp = fromRoot("out", ".rec");
  rmSync(tmp, { recursive: true, force: true });
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: size,
    isMobile: Boolean(flags.mobile),
    hasTouch: Boolean(flags.mobile),
    recordVideo: { dir: tmp, size },
    storageState: flags.auth && existsSync(flags.auth) ? flags.auth : undefined,
  });
  const page = await context.newPage();
  await page.goto(flags.url, { waitUntil: "networkidle" });
  await page.waitForTimeout(800);
  const steps: Step[] = flags.steps ? JSON.parse(readFileSync(flags.steps, "utf8")) : [{ wait: 1500 }, { scroll: 700, wait: 1500 }, { scroll: 700, wait: 1500 }];
  await runSteps(page, steps);
  await context.close(); // finishes the video file
  const webm = await page.video()!.path();
  await browser.close();
  ffmpeg(["-i", webm, ...toMp4, out]);
  rmSync(tmp, { recursive: true, force: true });
  console.log(`wrote ${path.relative(fromRoot(), out)}  (${size.width}x${size.height})`);
} else if (mode === "login") {
  if (!flags.url || !flags.auth) throw new Error("Usage: npm run record -- login --url <login page> --auth recordings/auth.json");
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(flags.url);
  console.log("Sign in in the window that opened, then close that window. The session is saved when it closes.");
  // Save on every navigation, so the last state before the window closes is kept.
  page.on("framenavigated", () => context.storageState({ path: flags.auth }).catch(() => {}));
  await page.waitForEvent("close", { timeout: 0 });
  await browser.close();
  console.log(`saved session to ${flags.auth} (it is git-ignored; treat it like a password)`);
} else if (mode === "screen") {
  if (process.platform !== "win32") throw new Error("Screen capture uses Windows gdigrab. On other systems record with OBS and drop the file in public/clips/.");
  const out = outFile();
  const raw = `${out}.raw.mkv`;
  const source = flags.window ? `title=${flags.window}` : "desktop";
  console.log(`recording ${source} for ${flags.seconds ?? 15} s ...`);
  ffmpeg(["-f", "gdigrab", "-framerate", "30", "-draw_mouse", "1", "-t", flags.seconds ?? "15", "-i", source, "-c:v", "libx264", "-crf", "0", "-preset", "ultrafast", raw]);
  ffmpeg(["-i", raw, "-vf", "scale=trunc(iw/2)*2:trunc(ih/2)*2", ...toMp4, out]);
  rmSync(raw, { force: true });
  console.log(`wrote ${path.relative(fromRoot(), out)}`);
} else {
  throw new Error('Use "web", "login" or "screen". See the notes at the top of scripts/record.ts.');
}
