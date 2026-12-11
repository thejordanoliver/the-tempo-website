import type { Recruit } from "../../data/recruiting.ts";
import { Image } from "../ui/Image.tsx";
import TeamLogo from "../teams/TeamLogo.tsx";
import {
  getRecruitRanking,
  getRecruitStatus,
  formatRecruitRating,
} from "../../data/recruiting.ts";
export default function RecruitCard({
  recruit,
  league,
}: {
  recruit: Recruit;
  league: string;
}) {
  const ranking = getRecruitRanking(recruit, "industry");
  const committed =
    recruit.is_enrolled || recruit.is_signed || recruit.is_committed;
  const status = getRecruitStatus(recruit);
  const team = {
    id: recruit.committed_team_id ?? undefined,
    name: recruit.committed_team_name,
    logo: recruit.committed_school_logo_url,
  };
  return (
    <article className="recruit-card" aria-label={recruit.name}>
      {committed && (team.id || team.logo) ? (
        <div className="recruit-background" aria-hidden="true">
          <TeamLogo team={team} league={league} />
        </div>
      ) : null}
      <div className="recruit-gradient" aria-hidden="true" />
      <div className="recruit-content">
        <header className="recruit-top">
          <div className="recruit-player">
            <span className="recruit-avatar">
              <svg
                viewBox="0 0 32 32"
                width="26"
                height="26"
                fill="currentColor"
                aria-hidden="true"
              >
                <circle cx="16" cy="10" r="6" />
                <path d="M5 29v-4a11 11 0 0 1 22 0v4z" />
              </svg>
              <Image src={recruit.image_url} alt="" loading="lazy" />
            </span>
            <div className="recruit-identity">
              <h3>{recruit.name}</h3>
              <p>{recruit.position ?? "—"}</p>
            </div>
          </div>
          <div className="recruit-rank">
            <strong>#{ranking.national ?? "—"}</strong>
            <span className={committed ? "recruit-commit" : ""}>
              {committed ? status.toUpperCase() : "NATIONAL"}
            </span>
          </div>
        </header>
        <div className="recruit-detail-row">
          <span>Nat {ranking.national ?? "—"}</span>
          <i />
          <span>Pos {ranking.position ?? "—"}</span>
          <i />
          <span>St {ranking.state ?? "—"}</span>
        </div>
        <div className="recruit-detail-row">
          <span
            className="recruit-stars"
            role="img"
            aria-label={
              ranking.stars == null ? "Unrated" : `${ranking.stars} of 5 stars`
            }
          >
            {[0, 1, 2, 3, 4].map((index) => (
              <span
                key={index}
                className={index < (ranking.stars ?? 0) ? "filled" : ""}
              >
                {index < (ranking.stars ?? 0) ? "★" : "☆"}
              </span>
            ))}
          </span>
          <i />
          <span>
            {ranking.stars == null ? "Unrated · " : ""}
            {formatRecruitRating(ranking.rating)}
          </span>
        </div>
        <div className="recruit-detail-row">
          <span className="recruit-school" title={recruit.high_school ?? ""}>
            {recruit.high_school ?? "High school unavailable"}
          </span>
          <i />
          <span>{recruit.height ?? "—"}</span>
          <i />
          <span>{recruit.weight ? `${recruit.weight} lbs` : "—"}</span>
        </div>
        {!committed ? <p className="recruit-uncommitted">{status}</p> : null}
      </div>
    </article>
  );
}
