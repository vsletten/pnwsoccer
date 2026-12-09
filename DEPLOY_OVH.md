# Deploying WA Soccer Tracker on an OVH Cloud VPS (~$5/mo)

This app is architected specifically to run fast and dirt-cheap on a single **OVH Cloud VPS-1** (or any 1–2 vCPU Ubuntu/Debian VPS):
- **Single container app** (Next.js standalone + Node 22 built-in SQLite WAL mode — zero separate Postgres bill, zero serverless cold starts)
- **Caddy reverse proxy** (automatic Let's Encrypt HTTPS certificates)
- **Fast cron sync** (~7 seconds for MLS NEXT + ECNL Northwest + RCL)

## 1. Point your domain to your OVH VPS IP
Create an `A` record pointing `wasoccertracker.com` (and `www`) to your OVH VPS IPv4 address.

## 2. Clone & launch with Docker Compose
```bash
git clone <your-repo-url> wa-soccer-tracker
cd wa-soccer-tracker

# Update Caddyfile with your domain name (replace `:80` with `wasoccertracker.com`)
nano Caddyfile

# Build and start
SYNC_SECRET="pick-a-long-random-secret" docker compose up -d --build
```

## 3. Run initial live sync
```bash
docker compose exec app npx tsx src/scripts/sync.ts
# Optional: pull every RCL flight (U8-U19 all divisions)
docker compose exec app npx tsx src/scripts/sync.ts rcl --all-flights
```

## 4. Schedule automatic weekend + nightly syncs (host crontab)
Run `crontab -e` on the OVH VPS:
```cron
# Every 20 minutes on Saturday & Sunday (Pacific game windows)
*/20 * * * 6,0 cd /root/wa-soccer-tracker && docker compose exec -T app npx tsx src/scripts/sync.ts >> /var/log/wa-soccer-sync.log 2>&1

# Nightly full sync at 3:15 AM
15 3 * * * cd /root/wa-soccer-tracker && docker compose exec -T app npx tsx src/scripts/sync.ts --all-flights >> /var/log/wa-soccer-sync.log 2>&1
```

## 5. Adding WPL (GotSport) fixtures
GotSport currently gates automated HTML scraping behind a human verification prompt, which this project respects and never bypasses. To ingest WPL fixtures cleanly:
- Drop a normalized JSON file into `./data/wpl-import.json` (see `WplImportMatch` in `src/lib/sync/wpl.ts`) and run `npm run sync:wpl`, or connect an official GotSport API token if WPL provides one.
