import type { ArchiveEntry } from "../../types/awards.ts";
import type { ScoreValue, TeamIdentity } from "../../types/sports.ts";
import TeamLogo from "../teams/TeamLogo.tsx";
export function AwardLeaders({
  leaders,
  metric,
  league,
}: {
  leaders: { team?: TeamIdentity; value?: ScoreValue }[];
  metric: string;
  league: string;
}) {
  if (!leaders?.length) return null;
  return (
    <div className="award-leaders" aria-label={`Most ${metric}`}>
      {leaders.slice(0, 3).map(({ team, value }, index) => (
        <div
          className="award-leader"
          key={team?.id ?? index}
          role="img"
          aria-label={`${team?.name ?? "Unknown team"}, ${value} ${metric}`}
        >
          <TeamLogo team={team ?? {}} league={league} />
          <strong>{value}</strong>
          <span>{team?.code || team?.name || "Unknown team"}</span>
        </div>
      ))}
    </div>
  );
}
export default function AwardArchive({
  entries,
  title,
  nameLabel,
  valueLabel,
  league,
  emptyMessage,
}: {
  entries: ArchiveEntry[];
  title: string;
  nameLabel: string;
  valueLabel: string;
  league: string;
  emptyMessage: string;
}) {
  if (!entries.length)
    return (
      <p className="award-state" role="status">
        {emptyMessage}
      </p>
    );
  return (
    <div className="award-archive" role="table" aria-label={title}>
      <div className="award-archive-heading" role="row">
        <span role="columnheader">{nameLabel}</span>
        <span role="columnheader">{valueLabel}</span>
      </div>
      {entries.map((entry, index) => (
        <div className="award-archive-row" role="row" key={entry.key ?? index}>
          <div className="award-row-identity" role="cell">
            {entry.team ? <TeamLogo team={entry.team} league={league} /> : null}
            <div>
              <span className="award-row-name">{entry.name}</span>
              {entry.detail ? (
                <span className="award-row-detail">{entry.detail}</span>
              ) : null}
            </div>
          </div>
          <span
            className="award-row-value"
            role="cell"
            aria-label={`${valueLabel}, ${entry.value}`}
          >
            {entry.value}
          </span>
        </div>
      ))}
    </div>
  );
}
