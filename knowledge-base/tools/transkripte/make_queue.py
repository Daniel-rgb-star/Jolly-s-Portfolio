#!/usr/bin/env python3
"""Build / update projekt/warteschlange.md from one or more video TSVs, and write ids-<channel>.txt.

Usage:
  python make_queue.py --queue ../../projekt/warteschlange.md \
      --tsv "Tyson 4D=../../projekt/videos-tyson-4d.tsv" \
      --tsv "Copy That=../../projekt/videos-copy-that.tsv"

  python make_queue.py --queue ... --done <id> [<id> ...]   mark items done
  python make_queue.py --queue ... --add "Tyson 4D|skool|2026-05-01|0|Resource pack doc|<url-or-id>"

Order: 1) "creative strategy" in title  2) long courses (>= 60 min)  3) everything else, newest first.
Existing rows (and their status) are kept; new ones are appended in the right priority.
"""
from __future__ import annotations

import argparse
import csv
import re
from pathlib import Path

HEAD = ("| # | Prio | Source | Kind | Date | Length | Title | ID | Status |\n"
        "|---|---|---|---|---|---|---|---|---|\n")
ROW = re.compile(r"^\|\s*\d+\s*\|(.*)\|\s*$")


def prio(title: str, seconds: int) -> int:
    if "creative strateg" in title.lower():
        return 1
    if seconds >= 3600:
        return 2
    return 3


def mmss(seconds: int) -> str:
    h, r = divmod(seconds, 3600)
    return f"{h}h{r // 60:02d}" if h else f"{r // 60}min"


def load(queue: Path) -> list[dict]:
    items = []
    if queue.exists():
        for line in queue.read_text(encoding="utf-8").splitlines():
            m = ROW.match(line)
            if not m:
                continue
            c = [x.strip() for x in m.group(1).split("|")]
            if len(c) != 8:
                continue
            items.append(dict(zip(["prio", "source", "kind", "date", "length", "title", "id", "status"], c)))
    return items


def save(queue: Path, items: list[dict]) -> None:
    # priority ascending, newest first inside each priority (two stable sorts)
    items.sort(key=lambda x: x["date"], reverse=True)
    items.sort(key=lambda x: int(x["prio"]))
    done = sum(1 for x in items if x["status"] == "done")
    out = [f"# Queue\n\n{len(items)} items, {done} done, {len(items) - done} open.\n",
           "Priority: 1 = \"Creative Strategy\" in title, 2 = long course (>= 60 min), 3 = rest.\n",
           "Status: open = no note yet, done = note written in raw/curated/.\n\n", HEAD]
    for n, x in enumerate(items, 1):
        out.append(f"| {n} | {x['prio']} | {x['source']} | {x['kind']} | {x['date']} | {x['length']} | "
                   f"{x['title'].replace('|', '/')} | {x['id']} | {x['status']} |\n")
    queue.write_text("".join(out), encoding="utf-8")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--queue", required=True, type=Path)
    ap.add_argument("--tsv", action="append", default=[], help='"Source=path.tsv"')
    ap.add_argument("--done", nargs="*", default=[])
    ap.add_argument("--add", action="append", default=[],
                    help='"source|kind|date|seconds|title|id"')
    a = ap.parse_args()

    items = load(a.queue)
    have = {x["id"] for x in items}
    for spec in a.tsv:
        source, path = spec.split("=", 1)
        ids_out = Path(path).with_name("ids-" + Path(path).stem.removeprefix("videos-") + ".txt")
        new_items = []
        with open(path, encoding="utf-8") as f:
            for row in csv.reader(f, delimiter="\t"):
                if not row or row[0] == "id":
                    continue
                vid, date, secs, title = (row + [""] * 4)[:4]
                s = int(secs or 0)
                it = {"prio": str(prio(title, s)), "source": source, "kind": "youtube", "date": date,
                      "length": mmss(s), "title": title, "id": vid, "status": "open"}
                new_items.append(it)
                if vid not in have:
                    items.append(it)
                    have.add(vid)
        new_items.sort(key=lambda x: x["date"], reverse=True)
        new_items.sort(key=lambda x: int(x["prio"]))
        ids_out.write_text("".join(x["id"] + "\n" for x in new_items), encoding="utf-8")
        print(f"{source}: {len(new_items)} videos -> {ids_out}")
    for spec in a.add:
        source, kind, date, secs, title, ident = spec.split("|", 5)
        if ident not in have:
            s = int(secs or 0)
            items.append({"prio": str(prio(title, s)), "source": source, "kind": kind, "date": date,
                          "length": mmss(s) if s else "", "title": title, "id": ident, "status": "open"})
            have.add(ident)
    for x in items:
        if x["id"] in a.done:
            x["status"] = "done"
    save(a.queue, items)
    print(f"queue: {len(items)} items -> {a.queue}")


if __name__ == "__main__":
    main()
