"""Shared helpers for the transcript tools (fetch.py, loom.py, list_videos.py)."""
from __future__ import annotations

import csv
import os
import sys
from pathlib import Path

BLOCK_SECONDS = 25        # one transcript line ~ 25 s of speech
PART_SECONDS = 60 * 60    # videos longer than this are split into 60-min parts


def ts(seconds: float) -> str:
    s = int(seconds)
    h, rem = divmod(s, 3600)
    m, s = divmod(rem, 60)
    return f"{h}:{m:02d}:{s:02d}" if h else f"{m}:{s:02d}"


def default_out_dir() -> Path:
    """Temporary folder OUTSIDE the project; override with TRANSCRIPT_DIR."""
    env = os.environ.get("TRANSCRIPT_DIR")
    if env:
        return Path(env).expanduser()
    return Path.home() / "kb-transcripts-tmp"


def refuse_if_inside_git(path: Path) -> None:
    """Full transcripts must never land in a git repository."""
    p = path.expanduser().resolve()
    for parent in [p, *p.parents]:
        if (parent / ".git").exists():
            sys.exit(f"ERROR: {p} is inside the git repository {parent}. "
                     "Transcripts must stay outside the project. Set TRANSCRIPT_DIR elsewhere.")


def group_blocks(snippets):
    """snippets: iterable of (start_seconds, text). Returns list of (start, text) ~25 s blocks."""
    blocks, cur_start, cur = [], None, []
    for start, text in snippets:
        text = " ".join(str(text).replace("\n", " ").split())
        if not text:
            continue
        if cur_start is None:
            cur_start = start
        elif start >= cur_start + BLOCK_SECONDS:
            blocks.append((cur_start, " ".join(cur)))
            cur_start, cur = start, []
        cur.append(text)
    if cur:
        blocks.append((cur_start, " ".join(cur)))
    return blocks


def write_transcript(out_dir: Path, file_id: str, header: dict, blocks) -> list[tuple[str, int]]:
    """Write one file, or <id>_p01.txt, <id>_p02.txt ... for > 60 min. Returns [(filename, words)]."""
    parts: dict[int, list] = {}
    for start, text in blocks:
        parts.setdefault(int(start // PART_SECONDS), []).append((start, text))
    if not parts:
        parts = {0: []}
    keys = sorted(parts)
    written = []
    for n, k in enumerate(keys, 1):
        name = f"{file_id}.txt" if len(keys) == 1 else f"{file_id}_p{n:02d}.txt"
        lines = [f"{key}: {val}" for key, val in header.items()]
        if len(keys) > 1:
            lines.append(f"Part: {n}/{len(keys)} (from {ts(k * PART_SECONDS)})")
        lines.append("")
        lines += [f"[{ts(s)}] {t}" for s, t in parts[k]]
        body = "\n".join(lines) + "\n"
        tmp = out_dir / (name + ".partial")
        tmp.write_text(body, encoding="utf-8")
        tmp.rename(out_dir / name)
        written.append((name, sum(len(t.split()) for _, t in parts[k])))
    return written


def already_done(out_dir: Path, file_id: str) -> bool:
    return (out_dir / f"{file_id}.txt").exists() or (out_dir / f"{file_id}_p01.txt").exists()


def append_index(out_dir: Path, rows) -> None:
    """index.tsv: filename, date, words, title."""
    idx = out_dir / "index.tsv"
    new = not idx.exists()
    with idx.open("a", newline="", encoding="utf-8") as f:
        w = csv.writer(f, delimiter="\t")
        if new:
            w.writerow(["filename", "date", "words", "title"])
        w.writerows(rows)


def read_meta(tsv: Path) -> dict[str, dict]:
    """Metadata TSV with columns id, datum, laenge_sekunden, titel (header optional)."""
    meta = {}
    with tsv.open(encoding="utf-8") as f:
        for row in csv.reader(f, delimiter="\t"):
            if not row or row[0] in ("id", "") or row[0].startswith("#"):
                continue
            row += [""] * (4 - len(row))
            meta[row[0]] = {"date": row[1], "seconds": row[2], "title": row[3]}
    return meta
