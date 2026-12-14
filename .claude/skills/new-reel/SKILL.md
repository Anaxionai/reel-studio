---
name: new-reel
description: Use FIRST whenever the user wants a new reel, short or video from reel-studio ("make a reel", "new video", "faceless video about X", "cut my talk into a reel"), before writing any spec or generating any voice. Runs a short conversation that offers options for each decision (kind, hook, language, voice provider, length, look, ending) and gets the script approved before anything is rendered. Not for small edits to an existing reel.
argument-hint: "[topic or idea]"
---

# New reel: decide together, then build

The user wants to choose, not be handed a finished video. Never write a spec, call a voice provider or render
before step 4 is approved. Paid voices cost quota, so nothing is voiced until the script is agreed.

## How to ask

- One decision at a time, with the AskUserQuestion tool: 2 to 4 options, a one-line consequence for each,
  your recommendation first and marked "(Recommended)". Group at most 3 related questions in one call.
- Skip a question the user already answered in their request. Do not re-ask a decision they made.
- Plain words. No jargon the user has not used.

## Before asking anything

1. Read `docs/STYLE.md` and `CLAUDE.md` (scene types, house rules, copy rules).
2. Run `npm run doctor`. Offer only the voice providers it marks `ok`. For one marked `MISS`, say what is
   missing (the key goes in `.env`, typed by the user, never pasted in chat).

## The conversation

### 1. What and who
- **Kind**: faceless (voice + graphics) / presenter (the user's talk video, cut in the house style) /
  mixed (graphics with clips of the user).
- **Topic and audience**, if not given. Then offer **three hooks** written in three different patterns
  (contrarian, pain mirror, curiosity gap). Each at most 10 spoken words and 6 on screen. The user picks or rewrites.

### 2. Language and voice
- **Language**: English / Malayalam-English mix (what the page uses) / both as two reels.
- **Voice**, limited to what works for that language:

| Voice | Languages | Cost | Notes |
|---|---|---|---|
| The user's own recording | any | free | Best for Malayalam. They read the approved lines; visuals are synced to the audio. |
| ElevenLabs | English; Malayalam only with model `eleven_v3` or newer | paid quota | Needs a voice ID. Ask which voice; a non-Indian voice reads Malayalam with an accent. |
| Deepgram | English only (no Malayalam voice) | paid, free starting credit | `voice` is the Aura model name. |
| Kokoro | English only | free, local | Default free voice. |
| Windows voice | English | free | Fallback, robotic. |

- **Always play a sample first.** Voice one line with the chosen provider and voice and send the file:
  `npm run voice -- "<the hook line>" --provider <name> --voice <voice>`. Ask: keep, try another voice, or
  switch provider. Do not voice the whole reel until the user accepts a sample. The user has rejected a
  slow, unnatural voice before, so ask about pace as well.

### 3. Shape
- **Length**: 20 to 35 s (Recommended) / up to 60 s for a list or story.
- **Look**: dark / light / mixed inserts. Mascot (AX Tutor code face): in the hook and CTA / not at all.
- **Ending**: call to action inside the last line with a short brand card (1.5 s at most) / no card, loop
  back to the first frame / contact card (phone, site).
- **Extras**: portal screen recording, the user's own clips, music. Ask only when relevant.

### 4. Script approval (the gate)
Show the whole reel as a table: scene, what is on screen, the spoken line. Give the estimated length.
Check every line against the copy rules in `docs/STYLE.md` (no guarantees, salary figures, unsourced
statistics, invented urgency). Ask: approve / change lines / start over. Loop until approved.

### 5. Build and review
1. Write `reels/<id>.json`. Record the choices in it (voice provider, model, voice).
2. `npm run make -- <id> --draft`, look at `out/<id>.sheet.jpg`, fix layout problems yourself first.
3. Send the draft video and the sheet. Say what you could not check (you cannot hear the voice).
4. Ask what to change. Only after the user says the draft is good: `npm run make -- <id>` for the final.
5. Commit the spec on a branch and open a draft PR.

## If the user says "just make it"
Use the recommended option for every unanswered question, list those choices in one short block, and still
stop at step 4 for script approval and at the voice sample.
