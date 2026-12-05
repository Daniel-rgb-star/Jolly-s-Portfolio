# Creative Strategy & Copywriting knowledge base - project status

Personal learning project. Sources: Tyson 4D (YouTube, Discord announcements, free Skool resources) and Copy That (YouTube).
Only my own summaries (with link + timestamp) live in this folder. Full transcripts stay in `~/kb-transcripts-tmp` (outside the project, never in git).

## Decisions (2026-12-05)
| Question | Decision |
|---|---|
| Where it runs | On my own computer (Claude Code desktop/terminal), not in a cloud container |
| Sources | YouTube (both channels); Discord + Skool via my logged-in Chrome (Claude in Chrome extension) |
| Period | All videos uploaded in the last 12 months: 2025-12-05 to 2026-12-05 |
| Channels | Tyson 4D https://www.youtube.com/@Tyson4D (UC6yRBiQFAODGoxrWcPokqcQ); Copy That https://www.youtube.com/channel/UCPrVjDohW98GDxq99E8eHUQ (confirm on first open) |
| Language of notes | English |
| Order | 1) "Creative Strategy" in title 2) long courses >= 60 min 3) rest, newest first |

## Rules learned the hard way
- Never fetch metadata in parallel, never for the whole channel (6 parallel requests for 510 videos = ~1 h full block, even in the browser).
- Transcripts: 30 s spacing -> block after ~27. Stable: 5 min per video, 45 min pause after each block, overnight in background.
- No video downloads, no proxies/VPN to dodge blocks - wait.
- Discord: read in the browser only. No token, no self-bot, no API scraping. Only Tyson's own posts; no other members' names or messages.
- Skool: free areas only. Skip locked/paid courses.

## Status
- [x] Tools written and tested offline (fake API): fetch.py, loom.py, list_videos.py, make_queue.py, run_overnight.sh
- [ ] Setup on my computer (`tools/transkripte/setup.sh`)
- [ ] Step 1: video lists for both channels -> projekt/videos-*.tsv, queue
- [ ] Step 2: overnight transcript run, notes in parallel
- [ ] Step 3: Skool classroom (resource pack: 2 Looms, 2 Google Docs; embedded masterclasses)
- [ ] Step 4: Loom transcripts
- [ ] Step 5: Discord announcements -> note + style profile
- [ ] Wiki topic pages filled

## Open questions
- Exact Skool community URL and Discord announcement channel name (open from my browser).
