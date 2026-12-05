#!/usr/bin/env python3
"""Fetch English YouTube transcripts, one video at a time, slowly.

Usage:
  python fetch.py --meta videos-tyson-4d.tsv --ids ids.txt --channel "Tyson 4D"

  --meta   TSV: id, datum, laenge_sekunden, titel
  --ids    file with one video ID per line (order = processing order); '#' lines ignored
  --out    target folder (default: $TRANSCRIPT_DIR or ~/kb-transcripts-tmp) - must be outside git

Environment:
  FETCH_PAUSE_SECONDS   pause between two videos (default 300 = 5 min)

Exit codes:
  0  all IDs processed (fetched, already present, or listed as unavailable)
  2  YouTube block detected (IpBlocked / RequestBlocked / 3 errors in a row) - wait, then rerun
  1  usage error

Writes into the target folder:
  <id>.txt or <id>_p01.txt, <id>_p02.txt ...   transcript with timestamps
  index.tsv          filename, date, words, title
  unavailable.tsv    id, reason   (no transcript / unplayable - a property of the video, skipped on reruns)
"""
from __future__ import annotations

import argparse
import csv
import os
import sys
import time
from datetime import datetime
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import (already_done, append_index, default_out_dir, group_blocks,  # noqa: E402
                    read_meta, refuse_if_inside_git, write_transcript)

from youtube_transcript_api import YouTubeTranscriptApi  # noqa: E402
from youtube_transcript_api._errors import (  # noqa: E402
    AgeRestricted, InvalidVideoId, IpBlocked, NoTranscriptFound, PoTokenRequired,
    RequestBlocked, TranscriptsDisabled, VideoUnavailable, VideoUnplayable,
)

# Problems that belong to the video itself: record and move on.
VIDEO_PROBLEMS = (TranscriptsDisabled, NoTranscriptFound, VideoUnavailable, VideoUnplayable,
                  AgeRestricted, InvalidVideoId)
# Signs that YouTube is throttling us: stop immediately.
BLOCKS = (IpBlocked, RequestBlocked)
MAX_ERRORS_IN_ROW = 3


def log(msg: str) -> None:
    print(f"{datetime.now():%Y-%m-%d %H:%M:%S} {msg}", flush=True)


def read_ids(path: Path) -> list[str]:
    ids = []
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip().split("\t")[0]
        if line and not line.startswith("#") and line != "id":
            ids.append(line)
    return list(dict.fromkeys(ids))


def read_unavailable(out_dir: Path) -> set[str]:
    p = out_dir / "unavailable.tsv"
    if not p.exists():
        return set()
    with p.open(encoding="utf-8") as f:
        return {row[0] for row in csv.reader(f, delimiter="\t") if row}


def mark_unavailable(out_dir: Path, vid: str, reason: str) -> None:
    with (out_dir / "unavailable.tsv").open("a", newline="", encoding="utf-8") as f:
        csv.writer(f, delimiter="\t").writerow([vid, reason])


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--meta", required=True, type=Path)
    ap.add_argument("--ids", required=True, type=Path)
    ap.add_argument("--channel", required=True)
    ap.add_argument("--out", type=Path, default=default_out_dir())
    args = ap.parse_args()

    out_dir = args.out.expanduser()
    out_dir.mkdir(parents=True, exist_ok=True)
    refuse_if_inside_git(out_dir)
    pause = float(os.environ.get("FETCH_PAUSE_SECONDS", "300"))

    meta = read_meta(args.meta)
    skip = read_unavailable(out_dir)
    todo = [v for v in read_ids(args.ids) if v not in skip and not already_done(out_dir, v)]
    log(f"{len(todo)} videos to fetch, pause {pause:.0f}s, target {out_dir}")

    api = YouTubeTranscriptApi()
    errors_in_row = 0
    for i, vid in enumerate(todo):
        if i:
            time.sleep(pause)
        m = meta.get(vid, {"date": "", "seconds": "", "title": ""})
        try:
            fetched = api.fetch(vid, languages=["en", "en-US", "en-GB"])
        except BLOCKS as e:
            log(f"BLOCKED at {vid}: {type(e).__name__}. Stopping. Wait (e.g. 45 min) and rerun.")
            return 2
        except VIDEO_PROBLEMS as e:
            log(f"skip {vid}: {type(e).__name__} (video has no usable transcript)")
            mark_unavailable(out_dir, vid, type(e).__name__)
            errors_in_row = 0
            continue
        except PoTokenRequired as e:
            log(f"skip {vid}: {type(e).__name__}")
            mark_unavailable(out_dir, vid, type(e).__name__)
            continue
        except Exception as e:  # network errors, 429s surfacing as YouTubeRequestFailed, parsing errors
            errors_in_row += 1
            log(f"error {vid} ({errors_in_row}/{MAX_ERRORS_IN_ROW}): {type(e).__name__}: {str(e)[:200]}")
            if errors_in_row >= MAX_ERRORS_IN_ROW:
                log("3 errors in a row - treating as a block. Stopping.")
                return 2
            continue
        errors_in_row = 0
        blocks = group_blocks((s.start, s.text) for s in fetched.snippets)
        header = {"Channel": args.channel, "Title": m["title"], "Date": m["date"],
                  "URL": f"https://www.youtube.com/watch?v={vid}",
                  "Language": f"{fetched.language_code}{' (auto-generated)' if fetched.is_generated else ''}"}
        written = write_transcript(out_dir, vid, header, blocks)
        append_index(out_dir, [(name, m["date"], words, m["title"]) for name, words in written])
        log(f"ok {vid} -> {', '.join(n for n, _ in written)} ({sum(w for _, w in written)} words) "
            f"[{i + 1}/{len(todo)}]")
    log("done")
    return 0


if __name__ == "__main__":
    sys.exit(main())
