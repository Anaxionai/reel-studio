import type { ProviderSettings } from "../lib/config";
import type { Word } from "../../src/types";

/**
 * A provider is one file that exports one object of these shapes, listed in the
 * index.ts next to it. Nothing else in the pipeline knows which service is behind it.
 */
type Base = {
  name: string;
  tier: "free" | "paid";
  /** null when usable, otherwise a short reason ("ELEVENLABS_API_KEY is not set"). */
  unavailable(settings: ProviderSettings): string | null;
};

export type TtsProvider = Base & {
  /** File extension this provider writes. */
  ext: "wav" | "mp3";
  /** Write speech for `text` to `outFile`. Return word timings if the service gives them. */
  synth(text: string, outFile: string, settings: ProviderSettings): Promise<{ words?: Word[] }>;
};

export type SttProvider = Base & {
  /** Word timings for the speech in an audio or video file. */
  transcribe(file: string, settings: ProviderSettings): Promise<Word[]>;
};
