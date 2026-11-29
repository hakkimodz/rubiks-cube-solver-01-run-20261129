// Rubik's Cube solver entry for rubiks-cube-solver-01-run-20261129.
//
// Strategy: Herbert Kociemba's two-phase algorithm (the kit's baseline engine,
// cube.mjs + twophase.mjs, MIT, see NOTICE-baseline), but unlike the house
// baseline — which stops at its FIRST solution of at most 22 moves — this
// driver keeps searching after the first solution and keeps the shortest one
// found within a fixed NODE budget. The budget is counted in search nodes,
// never in wall-clock time, so two runs write byte-identical output.
//
// Budget: 50,000,000 nodes per cube. Measured on this machine at ~23M
// nodes/sec, that is ~2.2 s per cube, ~22 s for the whole set of 10 plus
// ~1.4 s of table building — comfortably inside the 60 s wall, with a
// ~2.7x margin if the grader's CPU is slower. A 100M budget only improved
// the practice mean length from 19.3 to 19.2 moves, so 50M is the sweet spot.
//
// Fallback: if the budgeted search ever finds no solution (it always did on
// the practice set — first solutions need only ~1-2M nodes), run once more
// with first:true and a 100M budget; if even that fails, write an empty
// solution so the instance stays answered in format (0 points, but the entry
// still passes the gate).
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const NODES = 50_000_000;
const FALLBACK_NODES = 100_000_000;
const MAXLEN = 22;

initTables();
for (const id of readdirSync(I).sort()) {
  // One bad instance must never zero the whole set: isolate every instance
  // in its own try/catch and always write an answer file for it, even if
  // that answer is the empty solution (0 points for that instance, but the
  // entry still passes the gate and the other nine cubes still score).
  let moves = null;
  try {
    const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
    if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
    ({ moves } = solve(cube, { maxLength: MAXLEN, nodes: NODES, first: false }));
    if (moves === null) {
      ({ moves } = solve(cube, { maxLength: MAXLEN, nodes: FALLBACK_NODES, first: true }));
    }
    // Defensive check: never write a move list that does not solve the cube.
    if (moves !== null && !cube.clone().apply(moves).isSolved()) moves = [];
  } catch {
    moves = [];
  }
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), (moves ?? []).map(moveName).join(' ') + '\n');
}
