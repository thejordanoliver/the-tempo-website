import type { DraftResponse } from "../../types/draft.ts";
import playerPlaceholderAsset from "../../assets/draft-player-placeholder.png";
const playerPlaceholder = new URL(playerPlaceholderAsset, import.meta.url).href;
import {
  currentDraftPick,
  draftPickStatus,
  draftPosition,
} from "../../data/leagues/draft.ts";
import { teamIdentity } from "../../data/teams/teamIdentity.ts";
import TeamLogo from "../teams/TeamLogo.tsx";
import { Image } from "../ui/Image.tsx";
import "./DraftList.css";

export default function DraftList({
  data,
  league,
}: {
  data: DraftResponse;
  league: string;
}) {
  const teams = Array.isArray(data.teams) ? data.teams : [];
  const currentPick = currentDraftPick(data);

  return (
    <ol className="draft-list" aria-label="Draft picks">
      {(data.picks || []).map((pick) => {
        const athlete = pick.athlete;
        const team = teams.find(
          (item) => String(item.id) === String(pick.teamId),
        ) || { id: pick.teamId };
        const identity = teamIdentity(team, league);
        const status = draftPickStatus(pick, currentPick);
        const position = draftPosition(athlete, league);
        return (
          <li
            className="draft-card"
            key={pick.overall ?? `${pick.round}-${pick.pick}`}
          >
            <div className="draft-background" aria-hidden="true">
              <TeamLogo team={team} league={league} loading="lazy" />
            </div>
            <div className="draft-content">
              <div className="draft-player-row">
                {status ? (
                  <h3 className="draft-status">{status}</h3>
                ) : (
                  <div className="draft-player">
                    <span className="draft-headshot">
                      <span aria-hidden="true">
                        {athlete?.name
                          ?.split(/\s+/)
                          .map((part) => part[0])
                          .slice(0, 2)
                          .join("") || "—"}
                      </span>
                      <Image
                        src={athlete?.headshot || playerPlaceholder}
                        alt={athlete ? `${athlete.name} headshot` : ""}
                        loading="lazy"
                      />
                    </span>
                    <div className="draft-player-info">
                      <h3>{athlete?.name || "Awaiting selection"}</h3>
                      <span className="draft-position">
                        {athlete ? position || "N/A" : "Upcoming pick"}
                      </span>
                    </div>
                  </div>
                )}
                <span
                  className="draft-pick"
                  aria-label={`Overall pick ${pick.overall ?? pick.pick}`}
                >
                  <strong>#{pick.overall ?? pick.pick}</strong>
                  <small>OVERALL</small>
                </span>
              </div>
              {!status && (
                <p className="draft-details">
                  {[
                    athlete?.college || "N/A",
                    athlete?.height || "N/A",
                    athlete?.weight || "N/A",
                  ]
                    .filter(Boolean)
                    .map((value, index) => (
                      <span key={index}>{value}</span>
                    ))}
                </p>
              )}
              <p className="draft-details">
                <span className="draft-team-name">
                  {team.name || identity.shortName}
                </span>
                <span>RD: {pick.round}</span>
                <span>Pick: {pick.pick}</span>
              </p>
              {pick.traded && pick.tradeNote && (
                <p className="draft-trade">{pick.tradeNote}</p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
