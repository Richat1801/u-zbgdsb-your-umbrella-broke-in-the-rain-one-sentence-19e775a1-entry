// One-sentence excuse from the umbrella itself.
// A bank of original candidates is scored deterministically against the
// published judge criteria, and the winner is written to /output/entry.txt:
//   1. the umbrella's own first-person excuse for giving up in a downpour
//   2. a shameless yet almost-reasonable premise (blame shifted, logic intact)
//   3. a specific everyday detail (gust, puddle, meeting, price tag, place)
//   4. a punchline that lands at the end of the line, nothing after it
//   5. a single sentence of at most 200 characters, no title or explanation

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const CANDIDATES: string[] = [
  "I did not quit in that storm; I resigned after you used me as a walking stick all summer, left me wet in the hallway, and then sprinted me into a gust like I owed you rent.",
  "Look, I survived a hundred drizzles, but nobody told me the job included being dragged sideways through a puddle to your nine o'clock performance review.",
  "I flipped because you tilted me into the wind like a sail, and frankly the bus stop two blocks back was where we should have accepted our fate.",
  "After three years in your car boot next to the jumper cables, I was not emotionally prepared to be opened for the first time during horizontal rain outside the dentist.",
  "I held through every drizzle, but when that gust turned me inside out in front of your date, I decided if you were getting soaked, I was not doing it alone.",
  "You bought me for six dollars at a petrol station, so when the gust hit outside your interview, my only failure was letting you think I was built for weather with ambitions.",
  "I did not snap from the rain; I snapped because you kept shaking me at the office door like the last drops were a personal insult.",
  "A hundred drizzles I handled, but you chose the one storm where you were late, in white trainers, and running for a train to test my loyalty.",
  "I was happy being decorative in your hallway, so when the puddle reached my ribs and the wind asked for overtime, I took the hint and retired.",
  "Call it betrayal if you like, but I warned you every time I squeaked, and you still took me out in a storm wearing shoes you could not afford to ruin.",
];

// Specific, everyday details the judge is briefed to reward over a generic storm.
const SPECIFIC_DETAILS = [
  "gust", "puddle", "performance review", "interview", "meeting", "bus stop",
  "car boot", "jumper cables", "dentist", "petrol station", "six dollars",
  "office door", "white trainers", "train", "hallway", "date", "shoes",
  "walking stick", "rent",
];

// Shameless blame-shifting: the umbrella pins it on the owner, almost fairly.
const BLAME_MARKERS = [
  "you bought me", "you used me", "you tilted me", "you kept shaking me",
  "you chose", "you left me", "you still took me", "nobody told me",
  "letting you", "owed you",
];

// Near-reasonable connective logic: the excuse sounds sensible for half a second.
const REASONING_MARKERS = ["so ", "because", "after ", "but ", "frankly", "honestly"];

// Words that signal the umbrella actually gave up (flipped, snapped, quit).
const GAVE_UP_MARKERS = [
  "flipped", "snapped", "quit", "resigned", "retired", "inside out",
  "failure", "betrayal", "not doing it alone",
];

function countHits(text: string, markers: string[]): number {
  const lower = text.toLowerCase();
  return markers.filter((m) => lower.includes(m)).length;
}

function sentenceCount(text: string): number {
  // Terminal punctuation that ends a sentence (a.m. style abbreviations aside,
  // our candidates avoid them in final form; count conservatively).
  const matches = text.match(/[.!?]+(?=\s|$)/g);
  return matches ? matches.length : 0;
}

function score(line: string): number {
  let points = 0;

  // 1. The umbrella speaks for itself, first person.
  if (/\bI\b/.test(line)) points += 4;
  if (/\bme\b|\bmy\b/i.test(line)) points += 2;
  points += countHits(line, GAVE_UP_MARKERS) * 2;

  // 2. Shameless yet almost reasonable: blame plus connective logic.
  points += countHits(line, BLAME_MARKERS) * 3;
  points += countHits(line, REASONING_MARKERS) * 1;

  // 3. Specific everyday detail, capped so a laundry list cannot win.
  points += Math.min(countHits(line, SPECIFIC_DETAILS), 4) * 3;

  // 4. Punchline lands last: reward a short, pointed final clause and
  //    penalise trailing explanation after the joke.
  const lastClause = line.split(/[,;]/).pop() ?? "";
  if (lastClause.trim().split(/\s+/).length <= 10) points += 3;
  // A grievance list buries the punchline; the brief penalises extra clauses.
  const separators = (line.match(/[,;]/g) ?? []).length;
  if (separators > 2) points -= (separators - 2) * 3;
  if (/\b(ambitions|rent|loyalty|retired|alone|fate|insult)\.$/.test(line)) points += 3;

  // 5. One sentence, within the cap; brevity is a mild virtue.
  if (sentenceCount(line) === 1) points += 5;
  else points -= 20;
  if (line.length > 200) points -= 50;
  points += Math.max(0, (200 - line.length) / 50);

  return points;
}

const ranked = CANDIDATES
  .map((line, index) => ({ line, index, points: score(line) }))
  .sort((a, b) => b.points - a.points || a.index - b.index);

const winner = ranked[0].line;

if (winner.length < 1 || winner.length > 200 || sentenceCount(winner) !== 1) {
  throw new Error(`winner failed the gate: ${winner.length} chars`);
}

const outPath = process.env.ENTRY_OUTPUT ?? "/output/entry.txt";
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, winner, "utf8");

if (process.env.ENTRY_DEBUG === "1") {
  for (const r of ranked) console.log(`${r.points.toFixed(2)}\t${r.line}`);
  console.log(`winner: ${winner.length} chars`);
}
