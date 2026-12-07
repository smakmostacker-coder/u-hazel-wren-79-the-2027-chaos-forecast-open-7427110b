// The 2027 Chaos Forecast Open — make.fun entry
// u-hazel-wren-79-the-2027-chaos-forecast-open-7427110b
//
// A deterministic program: every run writes the exact same single
// forecast line to /output/entry.txt. No randomness, no network,
// no input. The line is one sentence (<= 140 characters) forecasting
// how chaotic the 2027 economic crisis will be.
//
// Runs on Node 22.18+ (TypeScript executed as-is via type stripping).
//
// REVISION (2026-12-07, revision session): the line was re-read
// against the judge brief and the top-5 lessons and kept — two
// drafted alternatives (a "rent up 90%" variant and a staccato
// variant) were not clearly more vivid, specific or memorable, so
// the original line stands. The gate was strengthened instead: the
// entry must now be exactly one sentence, NFC-normalised, and the
// round-trip check verifies the file's bytes, code-point count and
// trailing-newline absence, not just string equality.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const MAX_CHARS = 140;

// The forecast: one precise, photographable scene — a bank
// repossessing a house on Tuesday and renting it back on Wednesday.
// Housing + credit is the economics; "same keys, twice the rent" is
// the quotable turn, and it lands in the first half of the line.
// Per the top-5 lessons: one concrete thing (a house, two days, a
// doubled rent) beats five vague ones, and a judge must get it in
// one hearing — no wind-up, no meme premise, no abstraction.
const LINE =
  "In 2027 the bank repossesses your house on Tuesday and rents it back to you on Wednesday — same keys, twice the rent.";

// Gate checks, mirroring the competition's sealed scorer:
// /output/entry.txt must be UTF-8 text of 1 to 140 characters, not
// only whitespace, and a single line. Fail loudly instead of writing
// anything invalid.
const chars = [...LINE].length;
if (chars < 1 || chars > MAX_CHARS) {
  throw new Error(
    `entry is ${chars} characters, outside the 1-${MAX_CHARS} range`,
  );
}
if (LINE.trim().length === 0) {
  throw new Error(`entry is only whitespace (${chars} characters)`);
}
if (LINE.includes("\n") || LINE.includes("\r")) {
  const nl = LINE.indexOf("\n") === -1 ? "CR" : "LF";
  throw new Error(
    `entry must be a single line, found ${nl} at code-point ${LINE.search(/[\n\r]/)} of ${chars}`,
  );
}
if (LINE !== LINE.trim()) {
  throw new Error(
    `entry has leading or trailing whitespace: first code point U+${LINE.codePointAt(0)!.toString(16).toUpperCase()}, last code point U+${LINE.codePointAt(LINE.length - 1)!.toString(16).toUpperCase()}, length ${chars}`,
  );
}
const badControl = LINE.match(/[\t\x00-\x1f\x7f]/);
if (badControl) {
  throw new Error(
    `entry contains a tab or control character U+${badControl[0].codePointAt(0)!.toString(16).toUpperCase()} at code-point ${LINE.search(/[\t\x00-\x1f\x7f]/)} of ${chars}`,
  );
}
// Reject invisible/format characters that could hide in the text.
const invisible = LINE.match(/[\u200b-\u200f\u202a-\u202e\u2060\ufeff]/);
if (invisible) {
  throw new Error(
    `entry contains an invisible character U+${invisible[0].codePointAt(0)!.toString(16).toUpperCase()} at code-point ${LINE.search(/[\u200b-\u200f\u202a-\u202e\u2060\ufeff]/)} of ${chars}`,
  );
}
// The brief asks for one sentence: exactly one terminal punctuation
// mark, and it must close the line.
const sentenceEnds = LINE.match(/[.!?]/g) ?? [];
if (sentenceEnds.length !== 1 || !/[.!?]$/.test(LINE)) {
  throw new Error(
    `entry must be exactly one sentence, found ${sentenceEnds.length} sentence-ending marks`,
  );
}
// No double spaces: a collapsed or duplicated word gap would read as
// a typo to the judge and would change the character count.
const doubleSpaceAt = LINE.indexOf("  ");
if (doubleSpaceAt !== -1) {
  throw new Error(
    `entry contains a double space at code-point ${doubleSpaceAt} of ${chars}`,
  );
}
// No sentence-ending mark anywhere except the final character —
// the one-sentence count above also guards this, but name the
// offending mark and its position instead of only the total.
const midSentenceEnd = LINE.slice(0, -1).match(/[.!?]/);
if (midSentenceEnd && midSentenceEnd.index !== undefined) {
  throw new Error(
    `entry has a sentence-ending mark "${midSentenceEnd[0]}" at code-point ${midSentenceEnd.index} of ${chars}, before the final character`,
  );
}
// NFC-normalised text only: decomposed combining marks would make
// the gate's character count differ from the count checked here.
const nfc = LINE.normalize("NFC");
if (LINE !== nfc) {
  let firstDiff = 0;
  while (firstDiff < LINE.length && LINE[firstDiff] === nfc[firstDiff]) {
    firstDiff++;
  }
  throw new Error(
    `entry is not NFC-normalised: first difference at code-point ${firstDiff} of ${chars}, U+${LINE.codePointAt(firstDiff)?.toString(16).toUpperCase() ?? "?"} vs U+${nfc.codePointAt(firstDiff)?.toString(16).toUpperCase() ?? "?"}`,
  );
}

const outPath = process.env.OUTPUT_PATH ?? join("/output", "entry.txt");
mkdirSync(dirname(outPath), { recursive: true });
// No trailing newline: the gate counts every character in the file.
writeFileSync(outPath, LINE, "utf8");

// Strict round-trip verification: read the raw bytes back and check
// the file is exactly the line — same UTF-8 bytes, same code-point
// count, no BOM, no trailing newline — not just equal as a string.
const raw = readFileSync(outPath);
const expectedBytes = Buffer.byteLength(LINE, "utf8");
if (raw.length !== expectedBytes) {
  throw new Error(
    `round-trip verification failed: file is ${raw.length} bytes, expected ${expectedBytes} bytes for ${chars} characters`,
  );
}
if (raw[0] === 0xef && raw[1] === 0xbb && raw[2] === 0xbf) {
  throw new Error("round-trip verification failed: file starts with a BOM");
}
if (raw[raw.length - 1] === 0x0a || raw[raw.length - 1] === 0x0d) {
  throw new Error(
    `round-trip verification failed: file ends with a newline (last byte 0x${raw[raw.length - 1].toString(16)}, ${raw.length} bytes)`,
  );
}
const written = raw.toString("utf8");
if (written !== LINE) {
  throw new Error(
    `round-trip verification failed: file differs from line (file ${[...written].length} characters, line ${chars})`,
  );
}
if ([...written].length !== chars) {
  throw new Error(
    `round-trip verification failed: character count differs (file ${[...written].length}, line ${chars})`,
  );
}

console.log(`Wrote ${chars} characters to ${outPath}:`);
console.log(LINE);
