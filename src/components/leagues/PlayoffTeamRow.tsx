import type { PlayoffTeam, PlayoffMatchup } from "../../types/playoffs.ts";
import ThemeSource from "../ui/ThemeSource.tsx";
const placeholder =
  "https://res.cloudinary.com/dm3qtdhag/image/upload/v1781619331/placeholder/team.png";
export default function PlayoffTeamRow({
  team,
  matchup,
  bye = false,
}: {
  team?: PlayoffTeam | null;
  matchup?: PlayoffMatchup;
  bye?: boolean;
}) {
  const winner = !!team?.isWinner && matchup?.status === "complete";
  const scheduled = matchup?.status === "scheduled";
  const score = !team
    ? "–"
    : matchup?.bestOf !== 1
      ? team.wins
      : matchup?.status === "scheduled"
        ? "–"
        : (team.score ?? "–");
  const faded =
    matchup?.status === "complete" && !winner && typeof score === "number";
  return (
    <div
      className={`playoff-team${bye ? " playoff-bye-team" : ""}${winner ? " winner" : ""}${faded ? " faded" : ""}`}
    >
      <span className="playoff-seed">{team?.seed ?? (bye ? "" : "-")}</span>
      <picture className="playoff-team-logo">
        <ThemeSource srcSet={team?.logoDark || team?.logo || placeholder} />
        <img src={team?.logo || placeholder} alt="" />
      </picture>
      <span className="playoff-team-name">{team?.code ?? "TBD"}</span>
      {!bye ? (
        <span className={scheduled ? "playoff-record" : "playoff-score"}>
          {scheduled ? (team?.record ?? "0-0") : score}
        </span>
      ) : null}
    </div>
  );
}
