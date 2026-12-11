import type {
  StandingsGroup,
  StandingsResponse,
} from "../../types/standings.ts";
import type { EntityId } from "../../types/sports.ts";
import type { LeagueId } from "../leagues/leagues.ts";
import {
  hasLeague,
  leagueSports,
  leagueTabs,
  standingsPath,
} from "../leagues/leagues.ts";
export const hasTeamLeague = (league: unknown): league is LeagueId =>
  hasLeague(league) &&
  [
    "basketball",
    "football",
    "baseball",
    "hockey",
    "soccer",
    "volleyball",
  ].includes(leagueSports[league]);
export const teamHref = (league: string, id: EntityId) =>
  `/team/?${new URLSearchParams({ league, id: String(id) })}`;
export function teamTabs(league: string) {
  const tabs = ["schedule", "news"];
  if (
    [
      "nba",
      "wnba",
      "gleague",
      "mcbb",
      "wcbb",
      "nfl",
      "cfb",
      "mlb",
      "nhl",
    ].includes(league) ||
    (hasLeague(league) &&
      leagueSports[league] === "soccer" &&
      !["msoc", "wsoc"].includes(league))
  )
    tabs.push("roster");
  if (["nba", "wnba", "mcbb", "wcbb", "nfl", "cfb", "mlb"].includes(league))
    tabs.push("stats");
  if (leagueTabs(league).includes("standings")) tabs.push("standings");
  return [...tabs, "forum", "info"];
}
export function teamResource(
  league: string,
  id: EntityId,
  tab: string,
  season: string | number,
  page = 1,
) {
  if (
    !hasTeamLeague(league) ||
    !/^\d+$/.test(String(id)) ||
    !teamTabs(league).includes(tab)
  )
    return null;
  switch (tab) {
    case "schedule":
      return `/api/games/${leagueSports[league]}/team/${league}/${id}/${season}`;
    case "news":
      return `/api/news/team/${league}/${id}?limit=12&offset=${(page - 1) * 12}`;
    case "roster":
      return `/api/roster/${league}/${id}`;
    case "stats":
      return `/api/team/stats/${league}/${id}?season=${season}`;
    case "standings":
      return `${standingsPath(league)}?season=${season}&seasontype=2`;
    case "forum":
      return `/api/forum/team/${league}/${id}?page=${page}&limit=20`;
    default:
      return `/api/teams/${league}/${id}`;
  }
}

// Match by roster membership rather than conference IDs, which differ across APIs.
export function teamConferenceStandings(
  data: StandingsResponse | null,
  teamId: EntityId,
) {
  const list = <T>(value?: T[]): T[] => (Array.isArray(value) ? value : []);
  const containsTeam = (group: StandingsGroup): boolean =>
    [...list(group.standings), ...list(group.teams)].some(
      (row) => String(row.team?.id ?? row.id) === String(teamId),
    ) || [...list(group.divisions), ...list(group.children)].some(containsTeam);
  const filterGroups = (groups?: StandingsGroup[]): StandingsGroup[] =>
    list(groups).flatMap((group) => {
      if (list(group.standings).length || list(group.divisions).length)
        return containsTeam(group) ? [group] : [];
      return filterGroups(group.children);
    });
  return {
    ...data,
    conferences: list(data?.conferences).filter(containsTeam),
    groups: filterGroups(data?.groups),
    standings: list(data?.standings).some(
      (row) => String(row.team?.id ?? row.id) === String(teamId),
    )
      ? data?.standings
      : [],
  };
}
