#!/usr/bin/env python3
"""Fetch the transcript of a public Loom share link.

Usage:
  python loom.py https://www.loom.com/share/<id> [--channel "Tyson 4D (Skool)"] [--date 2026-05-01]

Reads the share page, finds the "source_url" that points to
cdn.loom.com/mediametadata/transcription/..., loads that JSON (list "phrases" with "ts" and
"value") and writes the same text format as fetch.py into $TRANSCRIPT_DIR as loom-<id>.txt.

Exit code 3 = the share page has no transcript URL -> open the video in the browser instead.
"""
from __future__ import annotations

import argparse
import html
import json
import re
import sys
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import (already_done, append_index, default_out_dir, group_blocks,  # noqa: E402
                    refuse_if_inside_git, write_transcript)

UA = "Mozilla/5.0 (personal knowledge-base script)"


def get(url: str) -> str:
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Language": "en"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode("utf-8", "replace")


def find_transcript_url(page: str) -> str | None:
    for raw in re.findall(r'"source_url"\s*:\s*"([^"]+)"', page):
        url = json.loads(f'"{raw}"')  # decodes / etc.
        if "mediametadata/transcription" in url:
            return url
    m = re.search(r'https:(?:\\u002F|/){2}cdn\.loom\.com(?:\\u002F|/)mediametadata(?:\\u002F|/)transcription[^"\s]+', page)
    return json.loads(f'"{m.group(0)}"') if m else None


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("url")
    ap.add_argument("--channel", default="Tyson 4D (Loom)")
    ap.add_argument("--date", default="")
    ap.add_argument("--title", default="")
    ap.add_argument("--out", type=Path, default=default_out_dir())
    a = ap.parse_args()

    m = re.search(r"loom\.com/(?:share|embed)/([0-9a-f]{16,})", a.url)
    if not m:
        sys.exit("Not a Loom share link: expected https://www.loom.com/share/<id>")
    loom_id = m.group(1)
    out = a.out.expanduser()
    out.mkdir(parents=True, exist_ok=True)
    refuse_if_inside_git(out)
    file_id = f"loom-{loom_id}"
    if already_done(out, file_id):
        print(f"already present: {file_id}")
        return 0

    page = get(f"https://www.loom.com/share/{loom_id}")
    title = a.title
    if not title:
        t = re.search(r'<meta property="og:title" content="([^"]*)"', page)
        title = html.unescape(t.group(1)) if t else ""
    turl = find_transcript_url(page)
    if not turl:
        print(f"NO TRANSCRIPT URL found on the share page of {loom_id}. "
              "Open the video in the browser and read the transcript there.")
        return 3
    data = json.loads(get(turl))
    phrases = data.get("phrases") or []
    if not phrases:
        print(f"Transcript JSON for {loom_id} has no 'phrases'.")
        return 3
    blocks = group_blocks((float(p.get("ts", 0)), p.get("value", "")) for p in phrases)
    header = {"Channel": a.channel, "Title": title, "Date": a.date,
              "URL": f"https://www.loom.com/share/{loom_id}", "Language": "en (Loom auto-transcript)"}
    written = write_transcript(out, file_id, header, blocks)
    append_index(out, [(n, a.date, w, title) for n, w in written])
    print(f"ok {file_id} -> {', '.join(n for n, _ in written)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
