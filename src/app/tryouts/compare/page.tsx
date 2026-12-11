import { Scale } from "lucide-react";
import { getTryoutDirectory } from "@/lib/tryouts";
import { TryoutsSubnav } from "@/components/TryoutsSubnav";
import { ClubCompareClient } from "@/components/ClubCompareClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Compare WA Youth Soccer Clubs Side-by-Side",
  description:
    "Neutral side-by-side comparison of Washington youth soccer clubs: live multi-league age-group team ladders, training field commute distance, fee structures, tryout windows, and official coach bio links.",
  alternates: { canonical: "/tryouts/compare" },
};

export default async function CompareClubsPage({
  searchParams,
}: {
  searchParams: Promise<{ clubs?: string; age?: string; gender?: string; area?: string }>;
}) {
  const sp = await searchParams;
  const clubs = getTryoutDirectory();

  const initialSlugs = sp.clubs
    ? sp.clubs
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 4)
    : [];

  const initialAge = sp.age || "all";
  const initialGender =
    sp.gender === "Boys" || sp.gender === "Girls" ? sp.gender : "all";
  const initialArea = sp.area || "none";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <section className="space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-500/35 text-cyan-300 text-xs font-bold uppercase tracking-wider">
          <Scale className="w-3.5 h-3.5" />
          Live Team Depth · Commute Proximity · Fee Structures
        </div>
        <h1 className="font-display italic font-extrabold text-4xl sm:text-5xl text-white leading-[0.95]">
          SIDE-BY-SIDE{" "}
          <span className="bg-gradient-to-r from-emerald-400 via-cyan-300 to-violet-400 bg-clip-text text-transparent">
            CLUB COMPARISON
          </span>
        </h1>
        <p className="text-slate-300 text-sm sm:text-base max-w-3xl leading-relaxed">
          Compare up to <strong className="text-white">4 Washington clubs</strong> side-by-side for your player&rsquo;s
          exact age group and gender. See every live 2026–27 team ladder, training complex proximity from your
          neighborhood, published fee model, and official coaching-staff links — then copy the URL to share with family.
        </p>
      </section>

      <TryoutsSubnav />

      <ClubCompareClient
        clubs={clubs}
        initialSlugs={initialSlugs}
        initialAge={initialAge}
        initialGender={initialGender}
        initialArea={initialArea}
      />
    </div>
  );
}
