import type { LeagueId } from "../../data/leagues/leagues.ts";
import type { StandingsResponse } from "../../types/standings.ts";
import { hasCollegePolls } from "../../data/leagues/collegeStandings.ts";
import CollegeRankings from "./CollegeRankings.tsx";
import StandingsTables from "./StandingsTables.tsx";
export function LeagueStandings({
  data,
  league,
  showRankings = true,
}: {
  data: StandingsResponse | null;
  league: LeagueId;
  showRankings?: boolean;
}) {
  if (showRankings && hasCollegePolls(league))
    return <CollegeRankings league={league} data={data} />;
  return <StandingsTables data={data} league={league} />;
}
