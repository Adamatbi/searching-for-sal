#!/bin/sh
# Make a fresh git worktree of this repository ready for the build and the
# review tools. Run it once, from anywhere inside the worktree:
#
#   sh tools/claude/worktree.sh
#
# It links the two node_modules folders from the main checkout and copies
# that checkout's browser profile, which holds the compiled shaders (a first
# load without them takes about a minute and a half longer).
set -e
here=$(cd "$(dirname "$0")" && pwd)
root=$(cd "$here/../.." && pwd)
main=$(cd "$(git -C "$root" rev-parse --path-format=absolute --git-common-dir)/.." && pwd)
if [ "$main" = "$root" ]; then
  echo "This is the main checkout. Nothing to do."
  exit 0
fi
[ -e "$root/node_modules" ] || ln -s "$main/node_modules" "$root/node_modules"
[ -e "$here/node_modules" ] || ln -s "$main/tools/claude/node_modules" "$here/node_modules"
if [ ! -e "$here/.chrome-profile" ] && [ -d "$main/tools/claude/.chrome-profile" ]; then
  cp -r "$main/tools/claude/.chrome-profile" "$here/.chrome-profile" 2>/dev/null || true
  rm -f "$here/.chrome-profile"/Singleton* 2>/dev/null || true
fi
echo "Worktree ready: $root (main checkout $main)"
