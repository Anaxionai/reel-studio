# /// script
# requires-python = ">=3.10,<3.13"
# dependencies = ["faster-whisper"]
# ///
"""Word timings for an audio or video file, as JSON on stdout: [{"text", "start", "end"}]."""
import argparse
import json
import sys

from faster_whisper import WhisperModel

p = argparse.ArgumentParser()
p.add_argument("file")
p.add_argument("--model", default="base")
p.add_argument("--language", default=None)
a = p.parse_args()

model = WhisperModel(a.model, device="cpu", compute_type="int8")
segments, _ = model.transcribe(a.file, word_timestamps=True, vad_filter=True, language=a.language)
words = [
    {"text": w.word.strip(), "start": round(w.start, 3), "end": round(w.end, 3)}
    for s in segments
    for w in (s.words or [])
    if w.word.strip()
]
sys.stdout.reconfigure(encoding="utf-8")
json.dump(words, sys.stdout, ensure_ascii=False)
