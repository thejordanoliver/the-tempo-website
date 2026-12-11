import type { RosterPlayer, RosterResponse } from "../../data/teams/roster.ts";
import PlayerLink from "../players/PlayerLink.tsx";
import { useState } from "react";
import { safeURL } from "../../utils/urls.ts";
import playerPlaceholderAsset from "../../assets/draft-player-placeholder.png";
const playerPlaceholder = new URL(playerPlaceholderAsset, import.meta.url).href;
import { decodeRosterResponse } from "../../data/teams/roster.ts";
import "./TeamRoster.css";
export function rosterGroups(data: RosterResponse | RosterPlayer[] | null) {
  const roster = Array.isArray(data)
    ? { players: data, sections: [] }
    : decodeRosterResponse(data);
  const sections = roster.sections.filter(
    (section): section is { title?: string; data: RosterPlayer[] } =>
      Array.isArray(section?.data) && section.data.length > 0,
  );
  return sections.length
    ? sections
    : roster.players.length
      ? [{ title: null, data: roster.players }]
      : [];
}
function RosterAvatar({ headshot }: { headshot?: string }) {
  const url = safeURL(headshot);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  return (
    <span className="roster-player-avatar">
      <img
        src={url && failedUrl !== url ? url : playerPlaceholder}
        alt=""
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => {
          if (url) setFailedUrl(url);
        }}
      />
    </span>
  );
}
export function RosterPlayerCard({
  player,
  league,
}: {
  player: RosterPlayer;
  league: string;
}) {
  const name = player.full_name || player.short_name || "Unknown player";
  const number = player.jersey_number;
  return (
    <PlayerLink
      league={league}
      id={player.id ?? player.player_id}
      className="roster-player-card"
    >
      <RosterAvatar headshot={player.headshot_url} />
      <span className="roster-player-info">
        <span className="roster-player-name">{name}</span>
        {number != null && number !== "" ? (
          <span className="roster-player-number">#{number}</span>
        ) : null}
      </span>
    </PlayerLink>
  );
}
export function RosterSkeleton() {
  return (
    <div
      className="team-roster roster-skeleton"
      role="status"
      aria-label="Loading roster"
      aria-busy="true"
    >
      {[0, 1, 2, 3, 4, 5].map((index) => (
        <div key={index} className="roster-player-card">
          <span className="roster-skeleton-avatar" />
          <span className="roster-skeleton-name" />
          <span className="roster-skeleton-number" />
        </div>
      ))}
    </div>
  );
}

export default function TeamRoster({
  data,
  league,
  onRetry,
}: {
  data: RosterResponse | RosterPlayer[] | null;
  league: string;
  onRetry?: () => void;
}) {
  let groups;
  try {
    groups = rosterGroups(data);
  } catch {
    return (
      <div className="roster-state" role="status">
        <p>Couldn’t load roster.</p>
        {onRetry ? (
          <button type="button" onClick={onRetry}>
            Try again
          </button>
        ) : null}
      </div>
    );
  }
  if (!groups.length)
    return (
      <div className="roster-state" role="status">
        <h3>No players found</h3>
      </div>
    );
  return (
    <div className="team-roster">
      {groups.map((section, index) => (
        <section
          className="roster-section"
          key={`${section.title ?? "players"}-${index}`}
          aria-label={section.title ?? "Players"}
        >
          {section.title ? <h3>{section.title}</h3> : null}
          <div className="roster-player-list">
            {section.data.map((player, slot) => (
              <RosterPlayerCard
                key={player.id ?? player.player_id ?? slot}
                player={player}
                league={league}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
