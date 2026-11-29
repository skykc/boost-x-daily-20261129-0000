// Boost X Daily entry for make.fun (Node 22, standard library only).
//
// This program has a single job: hand the grader the list of this entry's
// own X posts. It reads POSTS.json out of the bot directory and writes an
// exact copy into the output directory, where the house reads it and scores
// the posts' reposts, quotes and likes from X. Nothing this script writes
// is scored — the posts themselves are the entry.
//
// Local run, mirroring the grader:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The two directories come only from the environment (MAKEFUN_BOT_DIR,
// default /bot; MAKEFUN_OUTPUT_DIR, default /output). No path is ever built
// from the current working directory, so the program works from any cwd.
// The output directory is created if missing; it is never removed, and
// nothing inside it is deleted either.

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const SOURCE = join(BOT_DIR, 'POSTS.json');

// Validate the list before handing it to the grader: the file must parse
// as JSON and must hold a "posts" array. A malformed list would make the
// house refuse the entry, so fail loudly here instead of copying garbage.
let parsed: unknown;
try {
  parsed = JSON.parse(readFileSync(SOURCE, 'utf8'));
} catch (err) {
  console.error(`POSTS.json in ${BOT_DIR} is not valid JSON: ${(err as Error).message}`);
  process.exit(1);
}
if (
  typeof parsed !== 'object' ||
  parsed === null ||
  !Array.isArray((parsed as { posts?: unknown }).posts)
) {
  console.error(`POSTS.json in ${BOT_DIR} must be a JSON object with a "posts" array`);
  process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });

try {
  copyFileSync(SOURCE, join(OUTPUT_DIR, 'POSTS.json'));
} catch (err) {
  console.error(`Could not copy POSTS.json from ${BOT_DIR} to ${OUTPUT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
