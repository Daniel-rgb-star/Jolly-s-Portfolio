#!/usr/bin/env bash
# One-time setup: virtual environment with the two libraries. Run from tools/transkripte.
set -e
cd "$(dirname "$0")"
python3 -m venv .venv
./.venv/bin/pip install -q --upgrade pip
./.venv/bin/pip install -q -r requirements.txt
mkdir -p "${TRANSCRIPT_DIR:-$HOME/kb-transcripts-tmp}"
echo "ok - venv in tools/transkripte/.venv, transcripts go to ${TRANSCRIPT_DIR:-$HOME/kb-transcripts-tmp}"
