import type { EntityId, ScoreValue } from "../../types/sports.ts";
import { hasLeague, leagueSports } from "../leagues/leagues.ts";
const leagues = new Set([
  "nba",
  "wnba",
  "nfl",
  "cfb",
  "mcbb",
  "wcbb",
  "mlb",
  "nhl",
]);
export const validPlayerId = (id: unknown): id is EntityId =>
  /^\d+$/.test(String(id ?? "")) &&
  Number.isSafeInteger(Number(id)) &&
  Number(id) > 0;
export function playerApiLeague(league: string | null | undefined) {
  if (!league) return null;
  if (["mma", "ufc"].includes(league)) return "mma";
  if (
    league === "socc" ||
    (hasLeague(league) && leagueSports[league] === "soccer")
  )
    return "socc";
  return leagues.has(league) ? league : null;
}
export function playerHref(
  league: string | null | undefined,
  id?: EntityId | null,
) {
  if (!league || !playerApiLeague(league) || !validPlayerId(id)) return null;
  return `/${["mma", "ufc"].includes(league) ? "fighter" : "player"}/?${new URLSearchParams({ league: league === "mma" ? "ufc" : league, id: String(id) })}`;
}
export function playerResource(
  league: string,
  id: EntityId,
  section = "profile",
  { season, category }: { season?: string; category?: string } = {},
) {
  const apiLeague = playerApiLeague(league);
  if (!apiLeague || !validPlayerId(id)) return null;
  if (section === "profile")
    return apiLeague === "nba"
      ? `/api/roster/player/${id}`
      : `/api/roster/${apiLeague}/player/${id}`;
  if (apiLeague === "mma") return `/api/player/fightlog/ufc/${id}`;
  if (section === "stats") return `/api/player/stats/${apiLeague}/${id}`;
  const query = new URLSearchParams();
  if (season) query.set("season", season);
  if (category) query.set("category", category);
  return `/api/player/gamelog/${apiLeague}/${id}${query.size ? `?${query}` : ""}`;
}
export const statLabel = (value: string) =>
  value
    .replace(/_/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
export function seasonStatGroups(season: SeasonStatistics) {
  const source =
    season?.stats ||
    Object.fromEntries(
      (["averages", "totals", "miscellaneous"] as const).map((key) => [
        key,
        season?.[key],
      ]),
    );
  return Object.fromEntries(
    Object.entries(source)
      .filter(
        ([, values]) =>
          values && typeof values === "object" && !Array.isArray(values),
      )
      .map(
        ([key, values]) =>
          [
            key,
            Object.fromEntries(
              Object.entries(values ?? {}).filter(
                ([, value]) =>
                  typeof value === "number" || typeof value === "string",
              ),
            ),
          ] as const,
      )
      .filter(([, values]) => Object.keys(values).length),
  );
}

/** View filter for the backend's normalized season-type fields. */
export function seasonPhase(season: SeasonStatistics) {
  const type = String(season.season_type ?? "").toLowerCase();
  const label = String(season.season_type_label ?? type).toLowerCase();
  if (type === "3" || /post|playoff/.test(label)) return "postseason";
  if (type === "1" || /preseason|pre-season/.test(label)) return "preseason";
  return "regular";
}

type StatGroup = Record<string, ScoreValue | null>;

export interface SeasonStatistics {
  stats?: Record<string, StatGroup | null>;
  averages?: StatGroup | null;
  totals?: StatGroup | null;
  miscellaneous?: StatGroup | null;
  season_type?: ScoreValue;
  season_type_label?: string;
}
