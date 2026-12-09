import { runAllSyncs, runLeagueSync, type LeagueSlug } from "../lib/sync";

const args = process.argv.slice(2);
const allFlights = args.includes("--all-flights");
const target = args.find((a) => !a.startsWith("--")) as LeagueSlug | undefined;

async function main() {
  console.log(`[wa-soccer-tracker] Starting live league sync${target ? ` (${target})` : " (all 4 priority leagues)"}...`);
  const results = target ? [await runLeagueSync(target, { allFlights })] : await runAllSyncs({ allFlights });
  for (const r of results) {
    console.log(
      `  [${r.status.toUpperCase()}] ${r.league.padEnd(9)} | teams=${String(r.teams).padStart(4)} | matches=${String(r.matches).padStart(5)} | ${(r.durationMs / 1000).toFixed(1)}s | ${r.message}`
    );
  }
}

main().catch((err) => {
  console.error("Sync failed:", err);
  process.exit(1);
});
