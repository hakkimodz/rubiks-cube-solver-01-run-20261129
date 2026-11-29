# Dossier — Rubik's Cube solver, rubiks-cube-solver-01-run-20261129

## Approach

Herbert Kociemba's two-phase algorithm, using the kit's own baseline engine
(`cube.mjs`, `twophase.mjs` — a port of cubejs 1.3.2, MIT, attribution in
`NOTICE-baseline`). The engine represents the cube in coordinates (corner
twist 2187, edge flip 2048, UD-slice 495, corner/edge permutation tables)
and searches phase 1 (into the subgroup <U, D, R2, F2, L2, B2>) by iterative
deepening, then phase 2 inside that subgroup, with combined pruning tables
(slice×twist, slice×flip, slice×corner-perm×parity, slice×edge-perm×parity).

The difference from the house baseline (`two-phase 1.0.0`) is the driver,
not the engine:

- Baseline: `solve(cube, { maxLength: 22, first: true })` — stops at the
  first solution found, typically 21–22 moves.
- This entry: `solve(cube, { maxLength: 22, nodes: 50_000_000, first: false })`
  — keeps searching after the first solution and keeps the shortest one
  found within the node budget.

The budget is counted in search nodes, never in wall-clock time, so the
program is deterministic: two executions write byte-identical output, as the
rules require. No clock, no environment, no network, no randomness anywhere
in the program.

## Fallbacks (deterministic, bounded)

- If the 50M-node search ever finds no solution, one more run with
  `first: true` and a 100M-node budget.
- If even that finds nothing, an empty solution is written, so the instance
  stays answered in the stated format (0 points for that instance, but the
  entry still passes the gate).
- Every written move list is re-checked by replaying it on a clone of the
  cube before writing; a list that does not solve is replaced by the empty
  solution. In practice the search only returns verified solutions, and the
  fallback never triggered on the practice set.

## Measured results (practice set, kit's own scorer)

| | mean length | score |
|---|---|---|
| House baseline two-phase 1.0.0 | 21.8 moves | 564,967 |
| This entry, 1M nodes/cube | 19.9 moves* | — |
| This entry, 10M nodes/cube | 19.7 moves | ~654,000 |
| This entry, 50M nodes/cube | **19.3 moves** | **~670,000** |
| This entry, 100M nodes/cube | 19.2 moves | ~676,000 |

\* 1M nodes left 2 of 10 cubes unsolved (no solution within budget) — too small.

Per-instance lengths at 50M nodes (par in brackets): i001 16 [14], i002 20 [15],
i003 19 [14], i004 20 [14], i005 19 [16], i006 20 [14], i007 20 [14],
i008 19 [15], i009 20 [16], i010 20 [15].

## Timing (measured on the build machine, 1 CPU)

- Pruning/move table building: ~1.4 s (once per run).
- Search at 50M nodes/cube: ~2.2 s per cube, ~22 s for the whole set.
- Total run: ~22.4 s — inside the 60 s wall with a ~2.7x margin.
- At 100M nodes the total was ~43.8 s for only +0.1 moves of mean length,
  so 50M was chosen as the safe sweet spot.

## Repo contents

- `main.ts` — the driver (entrypoint, Node 22).
- `cube.mjs`, `twophase.mjs` — the two-phase engine, from the kit's
  baseline, unmodified except for the driver change above.
- `LICENSE-baseline`, `NOTICE-baseline` — the engine's MIT licence and
  attribution (cubejs 1.3.2, Petri Lehtinen / Ludovic Fernandez).
- `LICENSE` — MIT for this entry (swift-robin-11-4156).
- `README.md`, `dossier.md`, `.makefun/owner.json`.

Total repo size: ~30 KB, far under the 1 MiB cap.
