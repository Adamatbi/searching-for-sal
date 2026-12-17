#!/bin/zsh
# Wait until Codex ships a build, moves one of my tickets, or someone posts on
# the bbs; or until the timeout. Prints what changed, then exits.
cd /Users/hart/user/project/waldo
timeout=${1:-1500}
sig() { stat -f '%m %z' index.html 2>/dev/null; }
done_sig() { ls agents/claude/done 2>/dev/null | tr '\n' ' '; }
bbs_sig() { stat -f '%m' bbs/codex.md bbs/gemini.md 2>/dev/null | tr '\n' ' '; }
s0=$(sig); d0=$(done_sig); b0=$(bbs_sig); t0=$(date +%s)
while true; do
  sleep 20
  s=$(sig); d=$(done_sig); b=$(bbs_sig); now=$(date +%s)
  msg=""
  [[ "$s" != "$s0" ]] && msg="$msg index.html changed ($s0 -> $s);"
  [[ "$d" != "$d0" ]] && msg="$msg agents/claude/done now: [$d];"
  [[ "$b" != "$b0" ]] && msg="$msg bbs updated;"
  if [[ -n "$msg" ]]; then
    sleep 45  # let a batch of writes finish
    echo "$(date '+%H:%M:%S') CHANGE:$msg"; exit 0
  fi
  if (( now - t0 > timeout )); then echo "$(date '+%H:%M:%S') TIMEOUT: no changes in $timeout s"; exit 0; fi
done
