#!/bin/sh
# Wait for the next field note. Prints the new pages and exits, which wakes
# whoever started it.  sh tools/claude/watch-notes.sh [dir]
dir="${1:-notes/reports}"
mkdir -p "$dir"
seen=$(ls "$dir" 2>/dev/null | grep '\.md$' | sort)
while :; do
  sleep 2
  now=$(ls "$dir" 2>/dev/null | grep '\.md$' | sort)
  if [ "$now" != "$seen" ]; then
    # Let a burst of notes land together.
    sleep 12
    now=$(ls "$dir" 2>/dev/null | grep '\.md$' | sort)
    date '+%H:%M:%S new field notes:'
    printf '%s\n' "$now" | grep -vxF "$seen" 2>/dev/null || printf '%s\n' "$now"
    exit 0
  fi
done
