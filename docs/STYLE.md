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
