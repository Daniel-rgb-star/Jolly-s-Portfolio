#!/usr/bin/env python3
"""Step 1: list a channel's videos and add upload dates, slowly, newest first.

Usage:
  python list_videos.py https://www.youtube.com/@Tyson4D --since 2025-12-05 --out ../../projekt/videos-tyson-4d.tsv

1. ONE yt-dlp request in flat-playlist mode on <channel>/videos -> id, title, duration.
2. For each video, newest to oldest, ONE watch page request (sequential, pause between),
   read "uploadDate" and "lengthSeconds" from the HTML.
3. Stop at the first video older than --since.

Resumable: rows already in --out are not requested again.
Stops immediately on HTTP 429 (never parallel, never the whole channel).

Environment: LIST_PAUSE_SECONDS (default 20)
Output TSV columns: id, datum, laenge_sekunden, titel
"""
from __future__ import annotations

import argparse
import csv
import json
import os
import re
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

UA = ("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/131.0 Safari/537.36")


def flat_list(channel_url: str) -> list[dict]:
    url = channel_url.rstrip("/") + "/videos"
    cmd = [sys.executable, "-m", "yt_dlp", "--flat-playlist", "-J", "--no-warnings", url]
    data = json.loads(subprocess.run(cmd, check=True, capture_output=True, text=True).stdout)
    return [{"id": e["id"], "title": e.get("title") or "", "duration": e.get("duration")}
            for e in data.get("entries", []) if e.get("id")]


def watch_meta(vid: str) -> tuple[str, str]:
    req = urllib.request.Request(f"https://www.youtube.com/watch?v={vid}",
                                 headers={"User-Agent": UA, "Accept-Language": "en-US,en",
                                          "Cookie": "CONSENT=YES+1"})
    with urllib.request.urlopen(req, timeout=30) as r:
        page = r.read().decode("utf-8", "replace")
    d = re.search(r'"uploadDate"\s*:\s*"(\d{4}-\d{2}-\d{2})', page) \
        or re.search(r'"publishDate"\s*:\s*"(\d{4}-\d{2}-\d{2})', page)
    n = re.search(r'"lengthSeconds"\s*:\s*"(\d+)"', page)
    if not d:
        raise RuntimeError("uploadDate not found (consent page or changed layout?)")
    return d.group(1), (n.group(1) if n else "")


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("channel_url")
    ap.add_argument("--since", required=True, help="YYYY-MM-DD, oldest upload date to keep")
    ap.add_argument("--out", required=True, type=Path)
    a = ap.parse_args()
    pause = float(os.environ.get("LIST_PAUSE_SECONDS", "20"))

    known: dict[str, list[str]] = {}
    if a.out.exists():
        with a.out.open(encoding="utf-8") as f:
            for row in csv.reader(f, delimiter="\t"):
                if row and row[0] != "id":
                    known[row[0]] = row

    entries = flat_list(a.channel_url)
    print(f"{len(entries)} videos in channel list (one request)", flush=True)

    rows = []
    for i, e in enumerate(entries):
        if e["id"] in known:
            row = known[e["id"]]
        else:
            if i:
                time.sleep(pause)
            try:
                date, secs = watch_meta(e["id"])
            except urllib.error.HTTPError as err:
                if err.code == 429:
                    print("HTTP 429 - YouTube is throttling. Stopping; rerun later (resumes).")
                    break
                raise
            row = [e["id"], date, secs or str(e["duration"] or ""), e["title"]]
            print(f"{date} {e['id']} {e['title'][:70]}", flush=True)
        if row[1] < a.since:
            print(f"reached {row[1]} < {a.since}: stopping")
            break
        rows.append(row)
        # write after every row so an interruption loses nothing
        with a.out.open("w", newline="", encoding="utf-8") as f:
            w = csv.writer(f, delimiter="\t")
            w.writerow(["id", "datum", "laenge_sekunden", "titel"])
            w.writerows(rows)
    print(f"{len(rows)} videos in range -> {a.out}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
