import type { RecruitingTeamRanking } from "../../data/recruiting.ts";
import TeamLogo from "../teams/TeamLogo.tsx";
import { Link } from "../../app/router.tsx";
import { teamHref } from "../../data/teams/teams.ts";
const decimal = (value: unknown) =>
  value == null ||
  String(value).trim() === "" ||
  !Number.isFinite(Number(value))
    ? "—"
    : Number(value).toFixed(2);
export default function RecruitingTeamCard({
  item,
  league,
}: {
  item: RecruitingTeamRanking;
  league: string;
}) {
  const change =
    item.previous_rank != null && item.rank != null
      ? Number(item.previous_rank) - Number(item.rank)
      : 0;
  const team = { id: item.team_id, name: item.team_name };
  return (
    <article className="recruit-card recruiting-team-card">
      {team.id ? (
        <div className="recruit-background" aria-hidden="true">
          <TeamLogo team={team} league={league} />
        </div>
      ) : null}
      <div className="recruit-gradient" aria-hidden="true" />
      <div className="recruit-content">
        <header className="recruiting-team-top">
          <strong className="recruiting-team-rank">{item.rank ?? "—"}</strong>
          <div className="recruiting-team-name">
            <h3>
              {team.id ? (
                <Link to={teamHref(league, team.id)}>{item.team_name}</Link>
              ) : (
                item.team_name
              )}
            </h3>
            <p>{decimal(item.points)} points</p>
          </div>
          {change ? (
            <span
              className={`recruit-rank-change ${change > 0 ? "up" : "down"}`}
            >
              {change > 0 ? "↑ Up" : "↓ Down"} {Math.abs(change)}
            </span>
          ) : null}
        </header>
        <div className="recruiting-team-stats">
          {(
            [
              [item.total_commits, "Commits"],
              [item.five_stars, "5 ★"],
              [item.four_stars, "4 ★"],
              [item.three_stars, "3 ★"],
              [decimal(item.average_rating), "Avg"],
            ] as const
          ).map(([value, label]) => (
            <div key={label}>
              <strong>{value ?? "—"}</strong>
              <span>{label}</span>
            </div>
          ))}
        </div>
      </div>
    </article>
  );
}
