# reel-studio

Makes vertical reels and shorts (1080x1920, 30 fps) from a JSON spec: voiceover, captions,
text scenes, and framed screen recordings or supplied clips. Remotion renders; FFmpeg prepares footage.

The house look (two insert styles, overlay rules, reel structure) is in `docs/STYLE.md`. Read it before
writing a spec or a new scene.

## Making a reel (the normal job: do NOT write new code for this)

A NEW reel starts with the `new-reel` skill (`.claude/skills/new-reel`): offer options, play a voice sample,
get the script approved, and only then do the steps below.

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
  `dupe` (two image panels; one turns round and matches the other, with optional scan line and stamp).
  Also `pie` (slice lights up and pulls out) and `flow` (coins change course from one box to another). `bg: "live"` adds a moving grid.
  Real things: `logo` (marks in `public/logos`, credits there), `news` (an attributed note in our own words, never a copy of the
  publisher's page), `image` (a photo you have the right to use). `names`, `ledger` and `pie` take logos too.
  `mascot` takes `holds` (`coin`, `slice`) and `enter: "peek"`. `pose` gives it arms and legs and an action: `idle`, `wave`, `explain`, `shrug`,
  `thumbsup`, `typing`, `jetpack`, `parachute`, `sign` (board text in `sign`), `celebrate`, `cursor`, `inspect` (magnifying glass). `mood` sets the face: `talk`, `happy`, `wink`, `sad`,
  `surprised`, `thinking`. `reels/mascot-poses.json` shows them all; leave room above `parachute`, `sign`, `cursor` and `celebrate`. A part with a negative `at` is already on screen in the first frame (cold open).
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
  A still backdrop is never static: make cuts its bright subject out as a second layer, and the camera moves over both
  (`"move"`: `push`, `pull`, `left`, `right`, `up`, `down`; picked for you if left out) with dust drifting in front. `"flat": true` keeps one layer;
  raise `"dim"` when text sits over a busy picture.
- 3D film (Blender, free): one continuous 3D shot that runs behind the whole reel, with the 2D titles, tags and captions on top.
  See "3D + 2D reels" below.
- Supplied clips go in `public/clips/`. Fix them with `npm run prep -- vertical|silence|trim|loud|sheet` (usage at the top of `scripts/prep.ts`).

## 3D + 2D reels (`reels/paper-fraud-3d.json` is the worked example)

The picture is a 3D film made by a Blender Python script; the voice, title block, pinned tags, captions and sound are the normal 2D reel on top.

1. Write the spec with every scene an `insert` with `"parts": []` (or only `tag` parts) and
   `"backdrop": { "src": "bg/<id>-film.mp4", "film": true, "dim": 0.04 }`. `film` makes each scene show its own stretch of one long clip.
2. `npm run make -- <id> --no-render` voices the lines and writes the timings (`public/gen/<id>/props.json`). It stops at the missing film: that is expected.
3. Write `scripts/blender/<name>.py` (copy `paper_fraud.py`). It reads the timings, so every 3D move is placed with `at(scene, seconds)` on the spoken word.
   One world, stations in a row, one camera that travels instead of cutting, the 3D AX Tutor hopping along.
4. `npm run film -- <id> --script scripts/blender/<name>.py --stills 60,125,440` renders a few small stills into `out/3d/<id>/stills`. Look at them and fix the script first.
5. Render the frames. On a slow machine do not: `npm run film -- <id> --script ... --blend` saves `out/3d/<id>.blend`; render that on a faster
   computer (Blender 5.3+, Render Animation), then `npm run film -- <id> --frames <folder of f_0001.png ...>`. On a fast machine leave out `--blend`.
6. `npm run make -- <id> --draft`, look at the sheet, place the `tag` parts (x, y in frame pixels) on the 3D objects they name, then the final.

Changing a spoken line changes the timings: re-run steps 2 and 5. Changing only titles, tags or captions needs step 6 only.
The film, the frames and the .blend are not in git (large, and rebuilt from the script).

- `tag` part: a 2D label pinned to a spot: `{ "part": "tag", "text", "x", "y", "label"?, "tone"?, "side"?: "up" | "down", "at"?, "for"? }`.
- `"captionStyle"` on the reel (with `"captions": "words"`): `house`, `pill` (a chip per word, best over 3D and footage), `box`
  (selection box on the spoken word), `bold` (outlined capitals).

## Configuration

- `reel.config.json`: brand theme, default voice provider, fallback order, per-provider settings.
- `.env`: API keys only (`.env.example` lists them). Never put keys in JSON or commit them.
- `npm run doctor` shows which tools and providers are usable on this machine (Blender included; `winget install BlenderFoundation.Blender`). `npm run voice -- "text" --provider <name>` tests a voice.
- Free by default: Kokoro (local neural voice) then Windows voices; Whisper for transcription. Paid: ElevenLabs, Deepgram, Sarvam (Indian languages; no word timings, so use `"captions": "whisper"`), Gemini (Malayalam and mixed speech; no word timings).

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
