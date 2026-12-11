import type {
  LeagueId,
  ScoreboardResponse,
} from "../../data/leagues/leagues.ts";
import type { ScoreboardGame } from "../../types/sports.ts";
import type {
  Standing,
  StandingsGroup,
  StandingsResponse,
} from "../../types/standings.ts";
import { footballConferences } from "../../data/leagues/footballConferences.ts";
import { standingsPath } from "../../data/leagues/leagues.ts";
import { useResource } from "../../hooks/useResource.ts";
import { State } from "../ui/State.tsx";
import LeagueControlSlot from "./LeagueControlSlot.tsx";
import { LeagueScores } from "./LeagueScores.tsx";
const list = <T,>(value?: T[]): T[] => (Array.isArray(value) ? value : []);
const rows = (group: StandingsGroup): Standing[] => [
  ...list(group.teams),
  ...list(group.standings),
  ...list(group.divisions).flatMap(rows),
  ...list(group.children).flatMap(rows),
];
export default function FootballScores({
  data,
  league,
  season,
  conference,
  onChange,
}: {
  data: ScoreboardResponse | null;
  league: LeagueId;
  season: number;
  conference: string;
  onChange: (id: string) => void;
}) {
  const resource = useResource<StandingsResponse>(
    `${standingsPath(league)}?season=${season}&seasontype=2`,
  );
  const groups: StandingsGroup[] =
    league === "cfb"
      ? footballConferences
      : resource.data?.conferences?.length
        ? resource.data.conferences
        : list(resource.data?.groups);
  const selected = groups.find(
    (group, index) => String(group.id ?? index) === conference,
  );
  const ids = new Set(
    selected ? rows(selected).map((row) => String(row.team?.id ?? row.id)) : [],
  );
  const matches = (game: ScoreboardGame) =>
    [game.home, game.away].some(
      (team) => team?.id != null && ids.has(String(team.id)),
    );
  const filtered =
    selected && league !== "cfb"
      ? {
          ...data,
          games: list(data?.games).filter(matches),
          groups: list(data?.groups).map((group) => ({
            ...group,
            games: list(group.games).filter(matches),
          })),
        }
      : data;
  return (
    <>
      <LeagueControlSlot>
        <label>
          Conference
          <select
            value={conference}
            disabled={
              league !== "cfb" && (resource.loading || Boolean(resource.error))
            }
            onChange={(event) => onChange(event.target.value)}
          >
            <option value="">All conferences</option>
            {groups.map((group, index) => (
              <option key={group.id ?? index} value={group.id ?? index}>
                {group.shortName || group.name || "Conference"}
              </option>
            ))}
          </select>
        </label>
      </LeagueControlSlot>
      {league !== "cfb" && resource.error && (
        <State error="Filters unavailable. Showing all games." />
      )}
      <LeagueScores data={filtered} league={league} />
    </>
  );
}
