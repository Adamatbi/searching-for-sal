#!/bin/zsh
# One pass of every regression check I run on a new build.
#   tools/claude/checks/release.sh [--no-reload]
# Rebuilds my private review page from src (unless --no-reload), then runs the
# hide ghost checks, door gaps and the area surveys for open P0 tickets.
# Writes tools/claude/out/release-HHMM.txt and prints it.
cd /Users/hart/user/project/waldo || exit 1
T=$(date '+%H%M')
O=tools/claude/out/release-$T.txt
: > $O
if [[ "$1" != "--no-reload" ]]; then
  node tools/claude/cam.mjs reload 2>&1 | grep -v '^{' | tail -1 >> $O
fi
echo "index.html $(stat -f '%z B, %Sm' -t '%H:%M' index.html); src newest $(ls -t src/*.js src/homes/*.js | head -1 | xargs stat -f '%Sm %N' -t '%H:%M')" >> $O
run() { echo "== $1" >> $O; shift; "$@" 2>&1 | grep -v '^    at ' >> $O; }
run "hides 7 cm (r 0.45, ring 0)" zsh -c 'node tools/claude/checks/ghosts.mjs --d 2 --ring 0 --r 0.45 | tail -4'
run "hides 8 mm (r 0.1, ring 6)" zsh -c 'node tools/claude/checks/ghosts.mjs --d 2 --h 0.008 --r 0.1 | tail -4'
run "hides 7 cm wide ring (r 0.6, ring 6)" zsh -c 'node tools/claude/checks/ghosts.mjs --d 2 --h 0.07 --r 0.6 --ring 6 | tail -8'
run "door gaps (14 rows of 8mm 1111111111111 is a pass)" zsh -c 'echo "$(node tools/claude/checks/door-gaps.mjs | grep -c "8mm 1111111111111") of 14 pass"'
# Open P0 areas: 021 privy, 025 front skirting (45 floor 2), 027 #49 tripod foot.
run "021 privy" zsh -c 'node tools/claude/checks/area-ghosts.mjs --x0 -19.29 --x1 -18.58 --z0 15.29 --z1 15.98 --step 0.03 --top 3 | tail -8'
run "025 front skirting, 45 floor 2" zsh -c 'node tools/claude/checks/area-ghosts.mjs --x0 15.40 --x1 15.75 --z0 9.0 --z1 10.0 --y 4.11 --step 0.02 --top 3 | tail -8'
run "025 front skirting, 48 floor 3" zsh -c 'node tools/claude/checks/area-ghosts.mjs --x0 -4.40 --x1 -4.05 --z0 -12.0 --z1 -11.0 --y 7.26 --step 0.02 --top 3 | tail -8'
run "027 #49 Asha's tripod foot" zsh -c 'node tools/claude/checks/area-ghosts.mjs --x0 17.1 --x1 17.8 --z0 -17.0 --z1 -16.4 --y 10.41 --step 0.02 --top 3 | tail -8'
cat $O
