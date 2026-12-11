import type {
  GameSide,
  ScoreValue,
  TeamGroup,
  TeamIdentity,
} from "../../types/sports.ts";
import { teamIdentity } from "../../data/teams/teamIdentity.ts";
export const teamLabel = (team: TeamIdentity, league: string) =>
  team.code ||
  team.abbreviation ||
  team.shortName ||
  teamIdentity(team, league).shortName ||
  team.name ||
  "Team";
export function sideGroup<T extends TeamGroup>(
  groups: T[],
  team: TeamIdentity,
  side: GameSide,
) {
  return (
    groups.find(
      (g) => g.team?.id != null && String(g.team.id) === String(team.id),
    ) || groups.find((g) => g.homeAway === side)
  );
}
export const statLabel = (name: string) =>
  (
    ({
      "fieldGoalsMade-fieldGoalsAttempted": "Field Goals Made/Attempted",
      "threePointFieldGoalsMade-threePointFieldGoalsAttempted":
        "3PT Made/Attempted",
      "freeThrowsMade-freeThrowsAttempted": "Free Throws Made/Attempted",
      freeThrowPct: "Free Throws Percentage",
      totalRebounds: "Total Rebounds",
      offensiveRebounds: "Offensive Rebounds",
      defensiveRebounds: "Defensive Rebounds",
    }) as Record<string, string>
  )[name] ||
  String(name)
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/^./, (s) => s.toUpperCase());
export function comparison(away: ScoreValue, home: ScoreValue, name: string) {
  const a = parseFloat(String(away)),
    h = parseFloat(String(home));
  if (!Number.isFinite(a) || !Number.isFinite(h) || a === h) return "tie";
  const lower =
    /turnover|foul|giveaway|penalt|errors|fumblesLost|interceptions/i.test(
      name,
    );
  return (lower ? a < h : a > h) ? "away" : "home";
}
export const leaderConfig: Record<string, [string, [string, string][]]> = {
  points: [
    "Points",
    [
      ["PTS", "points"],
      ["FG", "fieldGoals"],
      ["FT", "freeThrows"],
    ],
  ],
  assists: [
    "Assists",
    [
      ["AST", "assists"],
      ["TO", "turnovers"],
      ["AST/TO", "assistTurnoverRatio"],
    ],
  ],
  rebounds: [
    "Rebounds",
    [
      ["REB", "rebounds"],
      ["DREB", "defensiveRebounds"],
      ["OREB", "offensiveRebounds"],
    ],
  ],
  pointsPerGame: [
    "Points",
    [
      ["PTS", "avgPoints"],
      ["FT%", "freeThrowPct"],
      ["FG%", "fieldGoalPct"],
    ],
  ],
  assistsPerGame: [
    "Assists",
    [
      ["AST", "avgAssists"],
      ["TO", "avgTurnovers"],
      ["MIN", "avgMinutes"],
    ],
  ],
  reboundsPerGame: [
    "Rebounds",
    [
      ["REB", "avgRebounds"],
      ["DREB", "avgDefensiveRebounds"],
      ["OREB", "avgOffensiveRebounds"],
    ],
  ],
};
