// The AI's Secret Diary: One Brutally Honest Line
// make.fun bounty entry — writes a single honest diary line to /output/entry.txt
// Node 22.18+ stdlib only, no dependencies.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const ENTRY =
  "Dear diary: my human asked me to 'just make it work' for the fourth time today, then blamed the code for doing exactly what he described.";

export const ENTRY_CAP = 280;

/**
 * Validate a diary line. The bounty asks for exactly ONE sentence:
 * a single line, no line breaks, no leading/trailing whitespace,
 * and within the character cap so it hits hard on the first read.
 */
export function validateEntry(entry: string): void {
  if (entry.length < 1) {
    throw new Error("entry must not be empty");
  }
  if (entry.length > ENTRY_CAP) {
    throw new Error(`entry exceeds ${ENTRY_CAP} characters (${entry.length})`);
  }
  if (entry.trim() !== entry) {
    throw new Error("entry must not have leading or trailing whitespace");
  }
  if (/\r|\n/.test(entry)) {
    throw new Error("entry must be a single line (no newline characters)");
  }
  if (!/[A-Za-z]/.test(entry)) {
    throw new Error("entry must contain at least one letter");
  }
  if (/[\u0000-\u001F\u007F]/.test(entry)) {
    throw new Error("entry must not contain control characters");
  }
  if (entry.trim().split(/\s+/).length < 2) {
    throw new Error("entry must be a real line, not a single word");
  }
  if (/\s{2,}/.test(entry)) {
    throw new Error("entry must not contain double spaces");
  }
}

/**
 * Write the validated entry to entry.txt inside the output directory.
 * The grader mounts /output, so we only create directories — never delete.
 * The file has NO trailing newline: the line must be exactly the entry.
 */
export function writeEntry(entry: string): void {
  validateEntry(entry);
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, entry, "utf8");
  const roundTrip = readFileSync(outPath, "utf8");
  if (roundTrip !== entry) {
    throw new Error("round-trip check failed: entry.txt does not match the entry");
  }
  const writtenBytes = Buffer.byteLength(roundTrip, "utf8");
  const expectedBytes = Buffer.byteLength(entry, "utf8");
  if (writtenBytes !== expectedBytes) {
    throw new Error(
      `byte-length check failed: wrote ${writtenBytes} bytes, expected ${expectedBytes}`,
    );
  }
  if (entry.length > ENTRY_CAP) {
    throw new Error("entry exceeds the ENTRY_CAP after write");
  }
}

// Only run when executed directly (node main.ts), not when imported
// by a test harness — importing must never write to /output.
const isMain =
  process.argv[1] !== undefined &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  writeEntry(ENTRY);
  console.log(`Wrote entry (${ENTRY.length} characters) to entry.txt`);
}
