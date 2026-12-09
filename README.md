# PNW Soccer (`pnwsoccer.ai`)

Unified Pacific Northwest youth soccer tracker pulling clubs, divisions, schedules, results, and PPM standings across **MLS NEXT**, **ECNL / ECNL RL Northwest**, **Regional Club League (RCL)**, and **WPL** into one fast, mobile-friendly web app.

> **Unofficial / Independent Project:** Not affiliated with MLS NEXT, ECNL, Washington Youth Soccer (RCL), or WPL. Tracks only club, team, match, and venue data—no player names, rosters, or personal info.

## Features

- **Unified PNW Club Hubs (`/clubs/[slug]`):** Every team a club fields across MLS NEXT, ECNL, and RCL on one page with official crests, 6 KPI cards, league/gender filters, Next Matchday, and Latest Results.
- **PPM-Sorted Standings & "What's at Stake" Simulator (`/teams/[slug]`):** Points-per-match tables, exact Win/Draw/Loss projected rank movements, clickable opponent pages, and Last-5 form badges.
- **Head-to-Head Match Preview Modal:** Compare Points/Match, Goals For/Game, Goals Against/Game, and recent form side-by-side.
- **Game-Day Family Utility:** Direct Google Maps field links, live Open-Meteo PNW weather forecasts, and one-click `.ics` calendar feeds (`/api/calendar/[slug]`).
- **My Family Multi-Team Hub (`/my-teams`):** Pin multiple kids' teams across different leagues into one combined chronological schedule and a single merged `.ics` subscription (`/api/calendar/watchlist`).
- **Beta Feedback & Sync Watchdog:** Built-in Feedback modal (`POST /api/feedback`) and optional AMX (`amx/0.1`) alert delivery.

## Data Sources

| League | Source | Status |
|---|---|---|
| **MLS NEXT** (Pro Player Pathway + Academy Division PNW) | Official MLS Assist JSON feeds | Live Sync |
| **ECNL & ECNL RL Northwest** (Boys & Girls U13–U19) | TotalGlobalSports / AthleteOne API | Live Sync |
| **Regional Club League (RCL)** (Boys & Girls U12–U19) | WYS SportsAffinity 26–27 | Live Sync (`--all-flights` for U8–U19) |
| **Washington Premier League (WPL)** | GotSport | Event Hub (human verification respected; optional `data/wpl-import.json`) |

## Tech Stack

- **Next.js 15 (App Router) + React 19 + TypeScript + Tailwind CSS v4**
- **Node 22 built-in SQLite (`node:sqlite`)** in WAL mode — zero external database required
- **Docker Compose + Caddy** (automatic Let's Encrypt HTTPS + HTTP/3) — runs comfortably on a single $4.54/mo OVH VPS-1 (`2 vCPU / 4 GB RAM`)

## Local Development

```bash
npm install
npm run sync          # Sync live 2026–27 MLS NEXT, ECNL, and RCL data into data/wa-soccer.db
npm run dev           # http://localhost:3456
```

## Production Deployment (OVH VPS)

See [DEPLOY_OVH.md](./DEPLOY_OVH.md) and [`deploy/pnwsoccer/`](./deploy/pnwsoccer/).

## License

Copyright (c) 2026 Victor Sletten. Licensed under the [PolyForm Noncommercial License 1.0.0](./LICENSE) (`PolyForm-Noncommercial-1.0.0`) — free for personal, family, club, and other non-commercial use; commercial use requires permission.

