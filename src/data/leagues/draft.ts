import type {
  DraftAthlete,
  DraftPick,
  DraftResponse,
} from "../../types/draft.ts";
import type { EntityId } from "../../types/sports.ts";
export const basketballPositions: Record<string, string> = {
  1: "PG",
  2: "SG",
  3: "G",
  5: "SF",
  6: "PF",
  7: "F",
  9: "C",
};
export const footballPositions: Record<string, string> = {
  8: "QB",
  9: "RB",
  1: "WR",
  7: "TE",
  10: "FB",
  46: "OT",
  47: "OG",
  91: "C",
  32: "DT",
  30: "LB",
  264: "EDGE",
  29: "CB",
  36: "S",
  96: "LS",
  80: "PK",
  94: "P",
};
export function draftPosition(
  athlete: DraftAthlete | null | undefined,
  league?: string,
) {
  return (
    athlete?.position?.displayName ||
    athlete?.position?.abbreviation ||
    athlete?.position?.name ||
    (league === "nfl" ? footballPositions : basketballPositions)[
      String(athlete?.position?.id ?? athlete?.positionId)
    ] ||
    ""
  );
}
export function getDefaultDraftYear(league: string, date = new Date()) {
  const year = date.getFullYear();
  return (
    year -
    ((league === "nfl" && date.getMonth() < 3) ||
    (league === "nba" && date.getMonth() < 5)
      ? 1
      : 0)
  );
}
export function currentDraftPick(data: DraftResponse | null) {
  return (
    data?.current?.pickId ??
    data?.picks?.find((pick) => pick.status === "ON_THE_CLOCK" && !pick.athlete)
      ?.overall
  );
}
export function draftPickStatus(pick: DraftPick, current?: EntityId) {
  return pick.status === "PICK_IS_IN"
    ? "PICK IS IN"
    : current != null && String(current) === String(pick.overall)
      ? "ON THE CLOCK"
      : null;
}
export function filterDraftPicks(
  data: DraftResponse | null,
  {
    team = "all",
    round = "all",
    search = "",
    league,
  }: { team?: string; round?: string; search?: string; league?: string } = {},
) {
  const query = search.trim().toLowerCase();
  const teams = Array.isArray(data?.teams) ? data.teams : [];
  return (Array.isArray(data?.picks) ? data.picks : []).filter(
    (pick) =>
      (team === "all" || String(pick.teamId) === team) &&
      (round === "all" || String(pick.round) === round) &&
      (!query ||
        [
          pick.athlete?.name,
          draftPosition(pick.athlete, league),
          (league === "nfl"
            ? footballSearchPositions
            : basketballSearchPositions)[String(pick.athlete?.positionId)],
          teams.find((t) => String(t.id) === String(pick.teamId))?.name,
        ].some((value) =>
          String(value ?? "")
            .toLowerCase()
            .includes(query),
        )),
  );
}

const basketballSearchPositions: Record<string, string> = {
  1: "Point Guard",
  2: "Shooting Guard",
  3: "Guard",
  5: "Small Forward",
  6: "Power Forward",
  7: "Forward",
  9: "Center",
};
const footballSearchPositions: Record<string, string> = {
  8: "Quarterback",
  9: "Running Back",
  1: "Wide Receiver",
  7: "Tight End",
  10: "Fullback",
  46: "Offensive Tackle",
  47: "Offensive Guard",
  91: "Center",
  32: "Defensive Tackle",
  30: "Linebacker",
  264: "EDGE",
  29: "Cornerback",
  36: "Safety",
  96: "Long Snapper",
  80: "Place Kicker",
  94: "Punter",
};
