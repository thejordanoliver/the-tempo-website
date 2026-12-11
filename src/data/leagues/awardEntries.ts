import type { ArchiveEntry, AwardRow } from "../../types/awards.ts";
import type { TeamIdentity } from "../../types/sports.ts";
function rankAwardSchools(data: AwardRow[]) {
  const schools = /* @__PURE__ */ new Map<
    string,
    { team: TeamIdentity; totalAwards: number; uniquePlayers: number }
  >();
  for (const row of data) {
    if (!row?.team?.id) continue;
    const key = String(row.team.id);
    const previous = schools.get(key);
    schools.set(key, {
      team: {
        ...previous?.team,
        ...row.team,
        name: previous?.team.name ?? row.team.name,
        shortName: previous?.team.shortName ?? row.team.shortName,
      },
      totalAwards: Math.max(
        previous?.totalAwards ?? 0,
        Number(row.totalAwards ?? 0),
      ),
      uniquePlayers: Math.max(
        previous?.uniquePlayers ?? 0,
        Number(row.uniquePlayers ?? 0),
      ),
    });
  }
  return [...schools.values()].sort(
    (a, b) =>
      b.totalAwards - a.totalAwards ||
      (a.team.name ?? a.team.shortName ?? "").localeCompare(
        b.team.name ?? b.team.shortName ?? "",
      ),
  );
}
function awardWinnerEntry(row: AwardRow, index: number): ArchiveEntry {
  return {
    key: `${row.id}-${row.season}-${index}`,
    name: row.playerName || row.coach || "Unknown winner",
    detail: row.awardTeam?.name || row.team?.name || row.school,
    value: String(row.season ?? "\u2014"),
  };
}
function championEntry(row: AwardRow, league: string): ArchiveEntry {
  return {
    key: `${row.season}-${row.id}-${row.selector}`,
    name: row.team?.name || row.champion || "Unknown team",
    detail:
      league === "nfl" && row.notes ? `Super Bowl ${row.notes}` : row.selector,
    value: String(row.season ?? "\u2014"),
  };
}
export { awardWinnerEntry, championEntry, rankAwardSchools };
