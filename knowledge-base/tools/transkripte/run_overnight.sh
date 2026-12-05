#!/usr/bin/env bash
# Background transcript run: fetch.py with 5 min between videos, 45 min pause after every block.
# Keeps the computer awake (caffeinate on macOS, systemd-inhibit on Linux).
#
# Usage (from tools/transkripte):
#   nohup ./run_overnight.sh "Tyson 4D" ../../projekt/videos-tyson-4d.tsv ../../projekt/ids-tyson-4d.txt \
#         >> "$HOME/kb-transcripts-tmp/run.log" 2>&1 &
set -u
CHANNEL="$1"; META="$2"; IDS="$3"
HERE="$(cd "$(dirname "$0")" && pwd)"
PY="$HERE/.venv/bin/python"
export FETCH_PAUSE_SECONDS="${FETCH_PAUSE_SECONDS:-300}"
BLOCK_PAUSE="${BLOCK_PAUSE_SECONDS:-2700}"
MAX_BLOCKS="${MAX_BLOCKS:-10}"

# keep awake while this script runs
if [ -z "${KB_AWAKE:-}" ]; then
  export KB_AWAKE=1
  if command -v caffeinate >/dev/null; then exec caffeinate -i "$0" "$@"; fi
  if command -v systemd-inhibit >/dev/null; then
    exec systemd-inhibit --what=idle:sleep --why="transcript run" "$0" "$@"; fi
  echo "WARNING: no caffeinate/systemd-inhibit found - make sure the computer does not sleep."
fi

blocks=0
while :; do
  "$PY" "$HERE/fetch.py" --meta "$META" --ids "$IDS" --channel "$CHANNEL"
  rc=$?
  if [ $rc -eq 0 ]; then echo "$(date '+%F %T') RUN FINISHED ($CHANNEL)"; exit 0; fi
  if [ $rc -ne 2 ]; then echo "$(date '+%F %T') fetch.py failed with code $rc - stopping"; exit $rc; fi
  blocks=$((blocks + 1))
  if [ $blocks -ge "$MAX_BLOCKS" ]; then echo "$(date '+%F %T') $blocks blocks - giving up for now"; exit 2; fi
  echo "$(date '+%F %T') block #$blocks - sleeping $((BLOCK_PAUSE / 60)) min, then resuming"
  sleep "$BLOCK_PAUSE"
done
