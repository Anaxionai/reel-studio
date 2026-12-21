# Anaxion AI reel style

Taken from the three reels on instagram.com/anaxionai as of 14 Dec 2026 (frames sampled every 1 to 2 s,
sound not heard). Colours are read off compressed frames, so treat hex values as close, not exact.

| Reel | Date | Length | Topic |
|---|---|---|---|
| `DgpYZjDpOTS` | 7 Dec | 59.5 s | "ChatGPT built your project. Can you defend it?" (interviews, AxTutor, AxGate Viva) |
| `Dgujyq5qM6e` | 9 Dec | 51.7 s | "Most freshers get this SQL question wrong" (LEFT JOIN + WHERE, Visual Lab) |
| `Dgz03WPqt6A` | 11 Dec | 36.3 s | "Why pay for a course before knowing if it's right for you?" (free AxGate Challenge) |

## Format

These are presenter-led reels, not faceless ones. A person talks to camera in Malayalam with English
technical words, and motion-graphic inserts cut in to show what is being said. Roughly half of the
first two reels is inserts; the third is presenter only, with text overlays.

Structure, in order:
1. **Hook (0 to 3 s):** presenter plus a big keyword ("SQL QUESTION", "80%", "Coding Level").
2. **Problem:** an insert that demonstrates it (the wrong query, the interviewer's questions).
3. **Back to presenter:** one or two keyword overlays ("SIMPLE", "CONFUSED?", "Boring").
4. **Product:** an insert showing the Anaxion answer (AX Tutor, Visual Lab, AxGate screens).
5. **Call to action:** presenter with tappable-looking chips ("Comment your answer", "Join the Waitlist", "Link in bio").
6. **End card (about 2 s):** dark, logo, "We don't teach. We forge.", phone number pill.

## Always on screen

- **Logo:** "ANAXION AI" wordmark top right, "AI" in brand blue, white or dark to suit the background.
- **Keyword overlay** (top left, over the presenter):
  - a small kicker line in white, Malayalam or mixed ("ഒരു simple", "Anaxion-ന്റെ Interactive");
  - one big keyword under it: heavy sans, upper case or title case, very tight letter spacing;
  - colour carries meaning: **lime yellow** (about `#D8F01E`) for the topic or the good thing,
    **red** (about `#F0201C`) for the problem or mistake, **white** for neutral.
- **Captions:** small white Malayalam, one or two lines, lower third, sometimes on a dark box. They are
  plain sentence captions, not word-by-word highlight captions.
- **Camera:** punch-in and punch-out zooms on the presenter between sentences; hard cuts into inserts.

## Insert style 1: light

- Background white to very pale lavender/pink/blue gradient.
- Soft, glossy 3D-looking objects (laptop, database cylinders, cards, a question-mark tile) with a
  soft floor shadow, in lavender, blue, mint and pink.
- White rounded cards with soft shadows for data (the `customers` / `orders` tables), pastel row tints.
- Pill labels in solid blue (about `#1D4ED8`) with heavy white text ("LEFT JOIN", "LEFT TABLE");
  red pills and red outlines mark the wrong or changed part; dashed outlines mark empty/NULL.
- A dark code chip for the SQL fragment (`WHERE o.status = 'paid'`), monospace.
- A pointer cursor that moves and clicks; a mock search bar or OS context menu typed and clicked live.
- Captions in dark grey, centred under the object.
- Portal screen recordings are shown tilted in 3D on white, with a gold glow around the element in use.

## Insert style 2: dark

- Near-black background with a soft blue glow behind the content.
- App-window mock-ups: traffic-light dots, title ("AX · Visual Lab"), a blue "INTERACTIVE" tag,
  monospace code with one highlighted line, a result list, and a slider (FROM / JOIN / WHERE) dragged by the cursor.
- GitHub-style dark repository screens for "real project" moments.
- Same keyword overlay as on the presenter: white kicker, lime-yellow keyword ("VISUAL LAB", "SLIDER").
- Used for product and code; the light style is used for concepts and problems.

## What the generator covers

Built: presenter scene (keyword overlays, punch zooms, CTA chips), light and dark inserts (pill, table,
code, list, slider, app window, cursor), plain captions, Malayalam font, logo bug, "We forge" end card,
tilted recordings with gold glow, one talk track with cutaways.

Not built: the glossy 3D objects of the light style (laptop, database cylinders, cards), the mock search
bar and OS context menu, the GitHub-style repo screen. Automatic Malayalam captions are untested.

The original reels are in `reference/` (not in git) for frame-by-frame comparison.

## House rules taken from the Anaxion video pipeline (added 14 Dec 2026)

The values in `src/looks.ts` and the title block now follow the house pipeline package
(`anaxion-motion/src/brand.ts` and the `anaxion-reel-mg` skill's `reel-style.md`):

- **Colours**: brand blue `#1B44E0`, cyan `#1EB9FE`, ink `#0A0A0A`, paper `#FAFAF8`, paper ink `#111214`.
  Caption palette: lime `#D8FC0C` (default, positive), red `#E40000` (negative), white (secondary). Focus glow amber `#FCCC6C`.
- **Title block** (reads as a Z): small lead line, word by word, 4-frame fade per word; the keyword in
  Inter Tight 800 at -0.055em **cuts on in one frame** (no spring, no fade); optional small `tail` line, right-aligned.
- **Watermark**: 270 px wide, top right, solid white on footage and dark scenes, solid dark on light ones.
  The cyan "AI" is for the end card only.
- **Cutaways** hard-cut in and out and never sit still: a slow linear push-in for the whole shot.
  This is the one linear move allowed.
- **End card**: 1.5 s at most. Put the call to action inside the last spoken line, not on a separate long card.
- **Copy** (from the pipeline's marketing rules): no job or placement guarantees, no salary figures,
  no statistics without a source link, no invented urgency, no named students or employers.

Not carried over yet: the site font Archivo for UI text (still Plus Jakarta Sans), the serif concept title,
the HUD network, 3D concept cards, sound effects, and delivery as a DaVinci Resolve project.

## All eleven published reels (downloaded to `reference/`, 18 Nov to 11 Dec 2026)

| Date | Id | Length | What it shows |
|---|---|---|---|
| 18 Nov | Df4ayZ9Jhi2 | 29.8 s | Red and blue lit footage, yellow centred keywords, cyan HUD network ("AX ENGINE"), light contact end card |
| 22 Nov | DgC2rS_K0FY | 48.1 s | Warm office, yellow condensed keywords, illustrated cards (human interview, AI screening) |
| 24 Nov | DgH3aFnpD5_ | 60.1 s | Dark studio, illustrated cards on white, small English caption lines |
| 26 Nov | DgNBCOpJlsn | 33.7 s | Green shirt, tech-illustration cards, HUD frame drawn over the speaker |
| 29 Nov | DgUr2OEy4o6 | 39.7 s | Brown shirt, Malayalam caption lines with yellow key words, one small card |
| 1 Dec | DgZsmHHSbfG | 43.0 s | 3D ChatGPT icon over screens, illustrated cards on white |
| 3 Dec | DgfjM2-p0f- | 30.8 s | Mostly speaker, a short run of cards (AI evaluation, transcription) |
| 5 Dec | DgkmsFoJnJv | 62.7 s | Second presenter, lime keyword, full-frame code editor and terminal cutaways |
| 7 Dec | DgpYZjDpOTS | 59.5 s | Lime keywords, full-frame pastel and product cutaways |
| 9 Dec | Dgujyq5qM6e | 51.7 s | Same system, serif title, tilted screens |
| 11 Dec | Dgz03WPqt6A | 36.3 s | Same system |

Two phases are visible. Until 3 Dec: **yellow** condensed keywords, cutaways as a rounded **card** floating over the
blurred speaker, flat illustrations, and a light grey contact end card (wordmark, "Contact Us" chip, phone number) on
almost every reel. From 5 Dec: **lime** keywords in the Z block, **full-frame** cutaways (code, product screens, pastel UI).
reel-studio builds the later system. The card cutaway and the light contact end card are not built.

## What the standout Shorts do (studied 14 Dec 2026)

Twelve Shorts that beat their own channel's median (Zack D. Films, ByteByteGo, Kurzgesagt, Fireship, Dhruv Rathee,
Think School, JR Studio, Vox, Johnny Harris). A small sample from very large channels: use it for format, not as proof.

- The first frame already shows the subject (an object, a logo, a face) with a short question. No intro line.
- Animated ones stay on one stage that changes, with 0 to 4 hard cuts in a minute; talking-head ones cut 10 to 30 times.
- Real, recognisable things are on screen: logos, product screens, places. Abstract shapes alone are rare.
- A character with a visible reaction carries the story where there is no presenter.
- Animated standouts run 52 to 70 seconds.

We take the structure, in our colours, type and mascot. We do not reuse anyone's footage, script or edit.

## What we took from reference reels (21 Dec 2026)

Six reels were studied frame by frame for technique only. We copy the method, never the artwork, script or edit.

| Reference style | What makes it work | Where it lives here |
|---|---|---|
| Clean 3D explainer (objects, flying camera) | One world, no cuts: the camera travels to the next idea; objects change state on the spoken word | `scripts/blender/`, `npm run film`, `"backdrop": { "film": true }` |
| 3D with 2D labels | Short labels pinned to the object being talked about, with a small heading | `tag` part |
| Chip captions | Each word in its own chip, the spoken word filled with the accent | `"captionStyle": "pill"` |
| Design-tool captions | Light running text, a selection box on the key word | `"captionStyle": "box"` |
| Cartoon captions | Outlined capitals, the key word in colour | `"captionStyle": "bold"` |
| Mascot inside the scene | The character stands in the world, looks at the thing, reacts on the reveal | 3D AX Tutor in `paper_fraud.py`; `reacts` on the 2D `mascot` part |
| Layered stills | Subject cut out and moved in front of its background, dust in front | automatic on still backdrops (`"move"`) |

Rules that came out of it:

- A reveal gets three things on the same frame: the object changes, the camera jolts closer, a sound lands. Never one without the others.
- The camera is already moving when a line starts and settles a moment after. It never sits dead still.
- Keep the top third of a 3D frame dark and empty: the title block lives there. Keep the subject in the middle third; captions sit below it.
- Mix 2D and 3D by job: 3D shows the thing happening, 2D names it (title, tag, caption). Do not repeat in 2D what the 3D already shows.
- Not possible from scripts: film-quality human characters and hand-drawn cartoon scenes. Those need a video model or an illustrator.
