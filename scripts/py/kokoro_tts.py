# /// script
# requires-python = ">=3.10,<3.13"
# dependencies = ["kokoro-onnx", "soundfile"]
# ///
"""Local Kokoro voice: text file in, WAV out. Called by scripts/providers/tts/kokoro.ts."""
import argparse
import os

import soundfile as sf
from kokoro_onnx import Kokoro

p = argparse.ArgumentParser()
p.add_argument("--text-file", required=True)
p.add_argument("--out", required=True)
p.add_argument("--model-dir", required=True)
p.add_argument("--voice", default="af_heart")
p.add_argument("--speed", type=float, default=1.0)
a = p.parse_args()

with open(a.text_file, encoding="utf-8") as f:
    text = f.read().strip()

kokoro = Kokoro(os.path.join(a.model_dir, "kokoro-v1.0.onnx"), os.path.join(a.model_dir, "voices-v1.0.bin"))
# Voice names starting with "b" are British English, the rest American.
lang = "en-gb" if a.voice.startswith("b") else "en-us"
samples, rate = kokoro.create(text, voice=a.voice, speed=a.speed, lang=lang)
sf.write(a.out, samples, rate)
