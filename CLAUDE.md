# reel-studio

Makes vertical reels and shorts (1080x1920, 30 fps) from a JSON spec: voiceover, captions,
text scenes, and framed screen recordings or supplied clips. Remotion renders; FFmpeg prepares footage.

The house look (two insert styles, overlay rules, reel structure) is in `docs/STYLE.md`. Read it before
writing a spec or a new scene.

## Making a reel (the normal job: do NOT write new code for this)

1. Write `reels/<id>.json` (copy `reels/demo.json`; every field is documented in `src/types.ts`, `ReelSpec`).
2. `npm run make -- <id> --draft` for a fast half-size preview, then without `--draft` for the final.
3. Look at `out/<id>.sheet.jpg` (12 frames in one image) to check layout. Do not read the mp4.
4. Voice lines are cached by text and voice in `public/gen/<id>/`; changing one line re-voices only that line.

Two kinds of reel, both in the house style (`docs/STYLE.md`):

- **Presenter reel** (`reels/house-presenter.json`): set `"track"` to the talk video. Run
  `npm run prep -- transcript public/clips/<talk>.mp4` to get timed lines, then cut the timeline into scenes
  with `from`/`to` in track seconds. `presenter` scenes show the speaker; `insert` scenes cut away while the
  talk carries on underneath. In these scenes every `at` is track time. Captions come from `subtitles`
  in the spec, or are transcribed if it is left out.
- **Faceless reel** (`reels/house-faceless.json`): each scene has `say` (synthetic voice); `at` is seconds
  from the scene start. `"mascot": true` on a text scene, or a `mascot` part, adds the AX Tutor icon.

Scene types:
- `presenter`: `overlays` (kicker + keyword + optional `tail`, tone lime / red / white; the keyword cuts on in one frame), `zooms` (punch in and out), `chips` (CTA chips, `click` adds the cursor).
- `insert`: `look` `light` (concepts, problems) or `dark` (product, code), optional `kicker` + `keyword`, then
  `parts`: `pill`, `text`, `table`, `code`, `list`, `slider`, `window`, `row`, `mascot` (`mood`),
  `count` (number that counts up), `names` (chips that drop in, optional strike-through), `ledger` (list with one reveal).
  Also `pie` (slice lights up and pulls out) and `flow` (coins change course from one box to another). `bg: "live"` adds a moving grid.
  Real things: `logo` (marks in `public/logos`, credits there), `news` (an attributed note in our own words, never a copy of the
  publisher's page), `image` (a photo you have the right to use). `names`, `ledger` and `pie` take logos too.
  `mascot` takes `holds` (`coin`, `slice`) and `enter: "peek"`. A part with a negative `at` is already on screen in the first frame (cold open).
- `slam`: full-screen kinetic words, one `beats` entry per spoken beat.
- `buildup`: one stage that builds up; each `steps` entry lands large, then shrinks onto a shelf when the next arrives; `finale` closes it.
- Any scene: `sfx` plays files from `public/sfx` (at most 5 in a reel); `enter` / `exit` (`zoom`, `whip`) and `punch` are camera moves.
  The house default is still a hard cut; use camera moves on the big beats only.
- `clip`: a video in a `phone` / `browser` frame or `none` (full screen); `zoom`, `focus`, `zoomAt`;
  `tilt` + `glow` for the tilted-on-white portal look.
- `hook`, `text`, `cta`: headline scenes (`*word*` = accent colour). `endcard`: brand close, text from `brand` in `reel.config.json`.

## Getting footage

- Website: `npm run record -- web --url <url> --out <name> [--mobile] [--steps recordings/<x>.json] [--auth recordings/auth.json]`
- Signed-in pages: the user runs `npm run record -- login --url <login url> --auth recordings/auth.json` and signs in by hand. Never type credentials for them.
- Whole screen or one window: `npm run record -- screen --out <name> --seconds 20 [--window "Title"]`
- Generated backgrounds: `npm run bg -- "what to show" --out <name> [--kind image] [--image <still to animate>]` (Higgsfield, paid per run;
  ask before running it). The file lands in `public/bg/`; put it behind an insert, slam or buildup scene with `"backdrop": { "src": "bg/<name>.mp4" }`.
  Backgrounds only: no real people, and no generated footage presented as real news footage.
- Supplied clips go in `public/clips/`. Fix them with `npm run prep -- vertical|silence|trim|loud|sheet` (usage at the top of `scripts/prep.ts`).

## Configuration

- `reel.config.json`: brand theme, default voice provider, fallback order, per-provider settings.
- `.env`: API keys only (`.env.example` lists them). Never put keys in JSON or commit them.
- `npm run doctor` shows which tools and providers are usable on this machine. `npm run voice -- "text" --provider <name>` tests a voice.
- Free by default: Kokoro (local neural voice) then Windows voices; Whisper for transcription. Paid: ElevenLabs, Deepgram, Sarvam (Indian languages; no word timings, so use `"captions": "whisper"`).

## Extending (follow these patterns; keep each addition to one file plus one registry line)

- **New voice or transcription service**: one file in `scripts/providers/tts/` (or `stt/`) exporting a `TtsProvider`
  (`scripts/providers/types.ts`), one entry in that folder's `index.ts`, one block in `reel.config.json`.
- **New scene type**: add its spec to the `SceneSpec` union in `src/types.ts`, one component in `src/components/`,
  one case in `SceneView` in `src/Reel.tsx`. If it needs data worked out before rendering, do that in `scripts/make.ts`.
- **New insert part**: add its shape to `Part` in `src/types.ts`, a component and a case in `src/components/Parts.tsx`.
- **Colours and fonts** live in `src/looks.ts` only. The AX Tutor icon is `src/components/Mascot.tsx` (the code face, chosen 14 Dec 2026).
- **Motion**: durations and easings live in `src/motion.ts`. Use them; do not invent per-scene timings.
  Entrances ease out over 14 frames, exits ease in over 8, staggers are 2 frames. No linear moves,
  except the slow push-in on insert scenes. The keyword never animates in: it cuts on.
- Captions stay inside the safe zone (clear of the top 220 px and bottom 380 px, which the apps cover).

## Checks

`npm run typecheck` must pass. After any change to `src/`, rebuild `demo` and look at its sheet.
Remotion is free for individuals and companies of up to 3 people; larger companies need its company licence.
