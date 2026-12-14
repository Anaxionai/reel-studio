import { existsSync, readFileSync, writeFileSync } from "node:fs";
import type { Word } from "../../src/types";
import type { Config } from "./config";
import { transcribe } from "../providers/stt";

/** Word timings for a video's speech. Transcribed once, then read from <video>.words.json beside it. */
export async function trackWords(config: Config, videoAbs: string): Promise<Word[]> {
  const cache = `${videoAbs}.words.json`;
  if (!existsSync(cache)) {
    console.log(`  transcribing ${videoAbs.split(/[\\/]/).pop()} (${config.stt.default}) ...`);
    writeFileSync(cache, JSON.stringify(await transcribe(config, videoAbs)));
  }
  return JSON.parse(readFileSync(cache, "utf8")) as Word[];
}
