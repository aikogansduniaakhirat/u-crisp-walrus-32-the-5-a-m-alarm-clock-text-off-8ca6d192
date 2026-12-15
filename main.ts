// make.fun entry — "The 5 A.M. Alarm Clock Text-Off"
// Gate: /output/entry.txt is UTF-8 text of 1..140 characters, not only whitespace;
// the brief also demands one line, sent by an alarm clock, ending with a period.
// Judge order: on subject -> real laugh from a fresh idea -> reads like one text
// from a machine -> smug appliance voice -> lands on first read.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const MAX_CHARS = 140;

const TEXT =
  "It's 5 A.M. I've been rehearsing for eight hours and you slept through all of it. Show some respect.";

function codePoints(s: string): number {
  return [...s].length;
}

function gate(text: string): void {
  const n = codePoints(text);
  if (n < 1 || n > MAX_CHARS) throw new Error(`entry is ${n} code points, cap ${MAX_CHARS}`);
  if (text.trim().length === 0) throw new Error("entry is only whitespace");
  if (/\r|\n/.test(text)) throw new Error("entry must be a single line");
  if (text !== text.trim()) throw new Error("entry has leading or trailing whitespace");
  if (!text.endsWith(".")) throw new Error("brief requires the line to end with a period");
  if (!/5\s*A\.?M\.?/i.test(text)) throw new Error("entry does not place itself at 5 A.M.");
  // criterion 3: one text message, no dialogue and no second speaker
  if ((text.match(/[?!]/g) || []).length > 0) throw new Error("entry shouts or asks a question");
  // criterion 2: the family the brief names as already worn out
  const WORN = [/snooze/i, /five more minutes/i, /you'?re not a morning person/i,
                 /rise and shine/i, /coffee/i, /i hate you too/i];
  for (const re of WORN) {
    if (re.test(text)) throw new Error(`entry falls into a tired alarm-clock joke ${re}`);
  }
  // criterion 4: the appliance has to be the one holding the opinion
  if (!/\bI\b/.test(text)) throw new Error("no appliance voice");
  // criterion 5: it lands on first read — the verdict is in the last six words
  const tail = text.trim().split(/\s+/).slice(-6).join(" ");
  if (!/[.!]$/.test(tail)) throw new Error("entry does not close on a verdict");
  // nothing may be addressed to the judge: that text is graded as part of the entry
  if (/\bjudge\b/i.test(text)) throw new Error("entry talks to the judge");
}

function main(): void {
  gate(TEXT);
  const dir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "entry.txt"), TEXT, { encoding: "utf8" });
  process.stdout.write(`wrote ${codePoints(TEXT)} chars\n`);
}

main();
