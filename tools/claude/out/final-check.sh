#!/bin/bash
# Final pass on Codex's 06:29 morning build: regression, underground surveys, drain route shots.
cd /Users/hart/user/project/waldo
O=tools/claude/out/final-$(date '+%H%M').txt
D=tools/claude/snap/$(date '+%H%M') && mkdir -p $D/homes && cp src/*.js $D/ && cp src/homes/*.js $D/homes/
{
  date '+%H:%M:%S'
  bash tools/claude/checks/release.sh 2>&1 | grep -v "^    at "
  echo "== platform walk-through"; node tools/claude/checks/area-ghosts.mjs --x0 1.4 --x1 9.75 --z0 -13.6 --z1 8.5 --y -5.51 --step 0.15 --top 6 2>&1 | grep -v "^    at "
  echo "== platform invisible walls"; node tools/claude/checks/invisible-walls.mjs --x0 1.4 --x1 9.75 --z0 -13.6 --z1 8.5 --y -5.51 --step 0.1 --top 6 2>&1 | grep -v "^    at "
  echo "== shrine ledge"; node tools/claude/checks/area-ghosts.mjs --x0 3.85 --x1 4.67 --z0 -4.32 --z1 -2.6 --y -5.25 --step 0.025 --top 6 2>&1 | grep -v "^    at "
  echo "== signal recess"; node tools/claude/checks/area-ghosts.mjs --x0 9.86 --x1 9.98 --z0 1.28 --z1 2.48 --y -6.52 --step 0.01 --top 6 2>&1 | grep -v "^    at "
  echo "== drain route shots"; node tools/claude/cam.mjs views tools/claude/views/r0632-drain.json --dir r0632-drain --jpg 86 --reload 2>&1 | grep -c "→"
  node tools/claude/sheet.mjs tools/claude/shots/r0632-drain --cols 3 --w 560 --out tools/claude/shots/r0632-drain/sheet.jpg
  date '+%H:%M:%S'
} > $O 2>&1
echo $O
