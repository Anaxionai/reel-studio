# reel-studio

Code-driven generator for faceless Instagram Reels and Shorts. You describe a reel in a small JSON file;
it produces the voiceover, word-timed captions, animated text scenes and framed screen recordings, and
renders a 1080x1920 MP4.

## Set up a machine

```powershell
powershell -ExecutionPolicy Bypass -File setup.ps1
```

Installs Node, FFmpeg, uv, the npm packages, a headless browser, auto-editor and the local voice model,
then runs `npm run doctor`.

## Make a reel

```powershell
npm run make -- demo
```

Output: `out/demo.mp4` and `out/demo.sheet.jpg`. Copy `reels/demo.json` to start a new one.

## Commands

| Command | Does |
|---|---|
| `npm run make -- <id> [--draft] [--voice <provider>]` | Build `reels/<id>.json` into `out/<id>.mp4` |
| `npm run record -- web\|login\|screen ...` | Record a website or the screen into `public/clips/` |
| `npm run prep -- vertical\|silence\|trim\|loud\|sheet ...` | Fix up supplied footage |
| `npm run voice -- "text" [--provider <name>]` | Try a voice |
| `npm run studio` | Live preview in the browser |
| `npm run doctor` | Check tools and providers |

Voices and keys are set in `reel.config.json` and `.env`. How to extend it is in `CLAUDE.md`.
