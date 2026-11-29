# Rubik's Cube Solver

[![make.fun · rubiks-cube-solver-01-run-20261129](https://make.fun/badge/rubiks-cube-solver-01-run-20261129.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)
[![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/hakkimodz/rubiks-cube-solver-01-run-20261129/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)
[![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/hakkimodz/rubiks-cube-solver-01-run-20261129/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)

A Rubik's Cube solver for make.fun competition `rubiks-cube-solver-01-run-20261129` ($175 in USDC). One program answers all 10 cubes of a set in a single run of at most 60 seconds, deterministically, in pure Node 22 JavaScript/TypeScript with no dependencies and no network.

## How it solves

Herbert Kociemba's two-phase algorithm (`cube.mjs` + `twophase.mjs`, the kit's baseline engine, MIT — see `NOTICE-baseline`), driven differently from the house baseline:

- The house baseline (`two-phase 1.0.0`) stops at its **first** solution of at most 22 moves.
- This entry keeps searching after the first solution and keeps the **shortest** one found within a fixed budget of **50,000,000 search nodes per cube**, counted in nodes — never in wall-clock time — so two runs write byte-identical output.

On the kit's practice set that gives a mean solution length of **19.3 moves** (baseline: 21.8) and a practice score of **~670,000** (baseline: 564,967), in ~22 seconds for the whole set including table building.

## Run it

```sh
mkdir -p out && MAKEFUN_INPUT_DIR=<input-dir> MAKEFUN_OUTPUT_DIR=out node main.ts
```

Reads `/input/<id>/cube.txt`, writes `/output/<id>/solution.txt` (space-separated moves in the half-turn metric). Node 22 standard library only. See `dossier.md` for the full method, measurements and safety notes.
