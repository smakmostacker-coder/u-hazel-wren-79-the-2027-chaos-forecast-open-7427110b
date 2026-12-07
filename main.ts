// The 2027 Chaos Forecast Open — make.fun entry
// u-hazel-wren-79-the-2027-chaos-forecast-open-7427110b
//
// A deterministic program: every run writes the exact same single
// forecast line to /output/entry.txt. No randomness, no network,
// no input. The line is one sentence (<= 140 characters) forecasting
// how chaotic the 2027 economic crisis will be.
//
// Runs on Node 22.18+ (TypeScript executed as-is via type stripping).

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
  throw new Error("entry is only whitespace");
}
if (LINE.includes("\n") || LINE.includes("\r")) {
  throw new Error("entry must be a single line");
}
if (LINE !== LINE.trim()) {
  throw new Error("entry has leading or trailing whitespace");
}
if (/[\t\x00-\x1f\x7f]/.test(LINE)) {
  throw new Error("entry contains a tab or control character");
}
// Reject invisible/format characters that could hide in the text.
if (/[\u200b-\u200f\u202a-\u202e\u2060\ufeff]/.test(LINE)) {
  throw new Error("entry contains an invisible character");
}

const outPath = process.env.OUTPUT_PATH ?? join("/output", "entry.txt");
mkdirSync(dirname(outPath), { recursive: true });
// No trailing newline: the gate counts every character in the file.
writeFileSync(outPath, LINE, "utf8");

// Round-trip verification: read back exactly what was written and
// confirm it matches the line byte for byte.
const written = readFileSync(outPath, "utf8");
if (written !== LINE) {
  throw new Error("round-trip verification failed: file differs from line");
}

console.log(`Wrote ${chars} characters to ${outPath}:`);
console.log(LINE);
