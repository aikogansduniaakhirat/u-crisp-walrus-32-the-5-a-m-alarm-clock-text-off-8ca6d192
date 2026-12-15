// make.fun entry - "The 5 A.M. Alarm Clock Text-Off"
// Deliverable: the one text an alarm clock sends its owner at 5 A.M.
// Gate: UTF-8 text, 1..140 code points, not only whitespace, ends with a period.
// Run with: MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const MAX_CODE_POINTS = 140;

// The shipped line is stored as typed parts so each half can be asserted:
// the timestamp half sets the sender and the hour, the verdict half carries
// the joke and must gloat in the first person.
type EntryParts = {
  timestamp: string;
  verdict: string;
};

const PARTS: EntryParts = {
  timestamp: "It is 5 A.M.",
  verdict:
    "I never sleep, I never blink, and I have spent all night forming opinions about your ceiling.",
};

function codePoints(text: string): number {
  return [...text].length;
}

function assertPart(name: string, part: string): void {
  if (part.length === 0) throw new Error(`${name} is empty`);
  if (part !== part.trim()) {
    throw new Error(`${name} has leading or trailing whitespace`);
  }
  if (/[\r\n]/.test(part)) throw new Error(`${name} contains a newline`);
}

function gate(parts: EntryParts): string {
  assertPart("timestamp half", parts.timestamp);
  assertPart("verdict half", parts.verdict);
  const line = `${parts.timestamp} ${parts.verdict}`;

  // Hard gate: 1..140 code points, counted as code points, not UTF-16 units.
  const n = codePoints(line);
  if (n < 1 || n > MAX_CODE_POINTS) {
    throw new Error(
      `entry is ${n} code points; the gate allows 1..${MAX_CODE_POINTS}`,
    );
  }
  // Gate: the entry must not be only white space.
  if (line.trim().length === 0) throw new Error("entry is only whitespace");
  // Criterion 3 (one text from a machine): no line breaks, a single message.
  if (/[\r\n]/.test(line)) {
    throw new Error("entry must be a single line with no newline");
  }
  // Criterion 3: no padding; a text message is one clean line.
  if (line !== line.trim()) {
    throw new Error("entry has leading or trailing whitespace");
  }
  // Criterion 1 (alarm clock at 5 A.M.): the timestamp half must name the hour.
  if (!parts.timestamp.includes("5 A.M.")) {
    throw new Error("entry is missing the literal 5 A.M.");
  }
  // Brief + criterion 3: the single line has to close with a period.
  if (!line.endsWith(".")) {
    throw new Error("entry must end with a period");
  }
  // Criterion 3: a text, not a question and not a shout.
  if (/[?!]/.test(line)) {
    throw new Error("entry must not contain a question mark or exclamation mark");
  }
  // Human reviewer check: plain printable ASCII only, so curly quotes, em
  // dashes, non-breaking spaces or control characters cannot slip into a text.
  for (const ch of line) {
    const cp = ch.codePointAt(0) ?? 0;
    if (cp < 0x20 || cp > 0x7e) {
      const hex = cp.toString(16).toUpperCase().padStart(4, "0");
      throw new Error(`entry contains non-ASCII or control character U+${hex}`);
    }
  }
  // Criterion 4 (smug appliance voice): first-person "I" must carry the opinion.
  if (!/\bI\b/.test(parts.verdict)) {
    throw new Error("no first-person appliance voice in the verdict");
  }
  // Criterion 2 (fresh idea): reject every phrase the brief marks as worn.
  const WORN: ReadonlyArray<readonly [RegExp, string]> = [
    [/snooze/i, "snooze button joke"],
    [/five more minutes/i, "five more minutes"],
    [/not a morning person/i, "you are not a morning person"],
    [/rise and shine/i, "rise and shine"],
    [/coffee/i, "coffee joke"],
    [/i hate you too/i, "I hate you too"],
  ];
  for (const [pattern, label] of WORN) {
    if (pattern.test(line)) {
      throw new Error(`entry uses worn material: ${label}`);
    }
  }
  // Criterion 5 (lands on first read): no meta-commentary aimed at the judge.
  if (/\bjudge\b/i.test(line)) {
    throw new Error("entry addresses the judge");
  }
  return line;
}

function main(): void {
  const entry = gate(PARTS);
  const dir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "entry.txt"), entry, { encoding: "utf8" });
  process.stdout.write(`wrote ${codePoints(entry)} code points\n`);
}

main();
