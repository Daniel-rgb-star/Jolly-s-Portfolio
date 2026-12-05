# Instructions for Claude in this folder

This is a personal knowledge base (see projekt/README.md for decisions and status). Work in English.

## Layout
raw/curated/tyson-4d/   one note per video/resource (use raw/curated/_template.md)
raw/curated/copy-that/  same for Copy That
wiki/                   topic pages linking to notes; wiki/tyson-4d-style-profile.md
tools/transkripte/      scripts (run setup.sh first)
projekt/README.md       status, decisions, open items - update after each session
projekt/warteschlange.md queue (make_queue.py; mark done with --done <id>)

File names: lowercase, hyphens, no umlauts, date first: 2026-09-09-creative-strategy-crash-course.md

## Hard rules
- Full transcripts only in $TRANSCRIPT_DIR (default ~/kb-transcripts-tmp). Never copy them into this folder or git.
  Notes are my own summaries; short phrases at most, always with a timestamp link (&t=<seconds>s).
- YouTube: never parallel; list_videos.py once per channel; fetch.py via run_overnight.sh (5 min / 45 min).
  On a block: wait. No proxies, VPN, or video downloads.
- Discord/Skool: only through my logged-in Chrome via Claude in Chrome. No tokens, self-bots, API scraping.
  Discord: only Tyson's own posts, no other members. Skool: free areas only.
- Before a long run, tell me the expected duration.

## Next steps (in order)
1. cd tools/transkripte && ./setup.sh
2. Step 1, Tyson 4D (one flat request, then sequential date lookups):
   .venv/bin/python list_videos.py https://www.youtube.com/@Tyson4D --since 2025-12-05 --out ../../projekt/videos-tyson-4d.tsv
   Then Copy That (confirm channel URL with me first):
   .venv/bin/python list_videos.py https://www.youtube.com/channel/UCPrVjDohW98GDxq99E8eHUQ --since 2025-12-05 --out ../../projekt/videos-copy-that.tsv
3. .venv/bin/python make_queue.py --queue ../../projekt/warteschlange.md \
      --tsv "Tyson 4D=../../projekt/videos-tyson-4d.tsv" --tsv "Copy That=../../projekt/videos-copy-that.tsv"
4. Tell me the estimated duration (videos x 5 min + block pauses), then start in background:
   mkdir -p ~/kb-transcripts-tmp
   nohup ./run_overnight.sh "Tyson 4D" ../../projekt/videos-tyson-4d.tsv ../../projekt/ids-tyson-4d.txt >> ~/kb-transcripts-tmp/run.log 2>&1 &
   (Copy That afterwards, not at the same time.) Windows: no caffeinate - set power plan to never sleep.
5. While it runs: write notes for finished transcripts (~/kb-transcripts-tmp/index.tsv), mark them done in the queue.
6. Skool, Loom (loom.py <share-url>; exit code 3 = read transcript in browser instead), Discord - see projekt/README.md.
