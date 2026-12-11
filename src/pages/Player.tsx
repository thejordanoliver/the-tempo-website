import type { MouseEventHandler, ReactNode } from "react";
import type {
  FightHistoryResponse,
  GameLogResponse,
  PlayerProfileData,
  PlayerSeason,
  PlayerStatsResponse,
} from "../types/players.ts";
import type { EntityId, TeamIdentity } from "../types/sports.ts";
import { hasLeague } from "../data/leagues/leagues.ts";
import { useState } from "react";

import { Link } from "../app/router.tsx";
import NavLinks from "../components/layout/NavLinks.tsx";
import "../components/players/Player.css";
import PlayerAwards from "../components/players/PlayerAwards.tsx";
import PlayerLink from "../components/players/PlayerLink.tsx";
import TeamLogo from "../components/teams/TeamLogo.tsx";
import { Image } from "../components/ui/Image.tsx";
import { State } from "../components/ui/State.tsx";
import { Table } from "../components/ui/Table.tsx";
import {
  playerApiLeague,
  playerHref,
  playerResource,
  seasonPhase,
  seasonStatGroups,
  statLabel,
  validPlayerId,
} from "../data/players/players.ts";
import { shortStatLabel } from "../data/players/statHeaders.ts";
import { teamIdentity } from "../data/teams/teamIdentity.ts";
import usePlayerTeams from "../hooks/usePlayerTeams.ts";
import { useResource } from "../hooks/useResource.ts";
import useVisitedTabs from "../hooks/useVisitedTabs.ts";

export function LogResult({
  result,
  score,
}: {
  result?: string;
  score?: string;
}) {
  const outcome = String(result || "")
    .trim()
    .toUpperCase();
  const color = /^(W|WIN)(?:\b|$)/.test(outcome)
    ? "win"
    : /^(L|LOSS)(?:\b|$)/.test(outcome)
      ? "loss"
      : "neutral";
  return (
    <span className={`player-result player-result-${color}`}>
      {[result, score].filter(Boolean).join(" ") || "—"}
    </span>
  );
}

const list = <T,>(value?: T[]): T[] => (Array.isArray(value) ? value : []);
const dateLabel = (value?: string) => {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.valueOf())
    ? null
    : date.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
};
function Resource<T>({
  path,
  children,
}: {
  path: string | null;
  children: (data: T | null) => ReactNode;
}) {
  const [version, setVersion] = useState(0);
  const resource = useResource<T>(path, version);
  return (
    <>
      <State {...resource} onRetry={() => setVersion((value) => value + 1)} />
      {!resource.loading && !resource.error && children(resource.data)}
    </>
  );
}
export function PlayerOverview({
  player,
  fighter,
}: {
  player: PlayerProfileData;
  fighter: boolean;
}) {
  const draft = player.draft_year
    ? [
        player.draft_year,
        player.draft_round && `Round ${player.draft_round}`,
        player.draft_number && `Pick ${player.draft_number}`,
      ]
        .filter(Boolean)
        .join(" · ")
    : null;
  const fields: [string, ReactNode][] = [
    ["Height", player.height],
    [
      "Weight",
      player.weight != null && player.weight !== ""
        ? `${player.weight} lbs`
        : null,
    ],
    ["Born", dateLabel(player.birth_date)],
    ["Hometown", player.birth_display],
    ["College", player.college],
    ["Experience", player.experience_display ?? player.experience],
    ["Draft", draft],
    ...(fighter
      ? ([
          [
            "Division",
            player.weight_class_text || player.weight_class_short_name,
          ],
          ["Country", player.citizenship],
          ["Reach", player.reach],
          ["Stance", player.stance_text],
          ["Camp", player.association_name],
          ["Fight style", player.style_text],
        ] satisfies [string, ReactNode][])
      : []),
  ];
  const rows = fields.filter(([, value]) => value != null && value !== "");
  const awards = [
    ...list(player.awards).filter((value) => typeof value === "string"),
    ...list(player.accolades)
      .map((award) => award.accolade_name)
      .filter((name): name is string => Boolean(name)),
  ];
  return (
    <>
      <section className="player-section">
        <h2>{fighter ? "Fighter" : "Player"} details</h2>
        {rows.length ? (
          <dl className="player-bio">
            {rows.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <State empty="No bio available." />
        )}
      </section>
      <PlayerAwards awards={awards} />
    </>
  );
}
export function SeasonTeam({
  season,
  league,
  teams = {},
}: {
  season: PlayerSeason;
  league: string;
  teams?: Record<string, TeamIdentity>;
}) {
  const id = season.team?.id || season.team_id;
  const team = { ...season.team, ...teams[String(id)], id };
  const code =
    team.code ||
    team.abbreviation ||
    team.shortName ||
    team.short_name ||
    season.team_slug ||
    "—";
  const content = (
    <>
      <TeamLogo team={team} league={league} />
      <span>{code}</span>
    </>
  );
  return <span className="player-season-team">{content}</span>;
}

export function PlayerSeasonStats({
  data,
  league,
}: {
  data: PlayerStatsResponse | null;
  league: string;
}) {
  const allSeasons = list(data?.seasons);
  const [phase, setPhase] = useState("regular");
  const seasons = allSeasons.filter((season) => seasonPhase(season) === phase);
  const teamLeague = data?.league || league;
  const teamResource = usePlayerTeams(
    teamLeague,
    allSeasons.map((season) => season.team?.id || season.team_id),
  );
  const [selected, setSelected] = useState("");
  const categories = [
    ...new Set(
      seasons.flatMap((season) => Object.keys(seasonStatGroups(season))),
    ),
  ];
  const category = categories.includes(selected) ? selected : categories[0];
  const columns = [
    ...new Set(
      seasons.flatMap((season) =>
        Object.keys(seasonStatGroups(season)[category] || {}),
      ),
    ),
  ];
  if (!allSeasons.length) return <State empty="No season stats." />;
  return (
    <section className="player-section">
      <h2>Season stats</h2>
      <div className="player-filters">
        <label className="player-filter">
          Season type
          <select
            value={phase}
            onChange={(event) => setPhase(event.target.value)}
          >
            <option value="regular">Regular Season</option>
            <option value="postseason">Postseason</option>
            {allSeasons.some(
              (season) => seasonPhase(season) === "preseason",
            ) && <option value="preseason">Preseason</option>}
          </select>
        </label>
        {categories.length > 0 && (
          <label className="player-filter">
            Category
            <select
              value={category}
              onChange={(event) => setSelected(event.target.value)}
            >
              {categories.map((value) => (
                <option key={value} value={value}>
                  {statLabel(value)}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      {teamResource.loading || teamResource.error ? (
        <State {...teamResource} onRetry={teamResource.retry} />
      ) : columns.length ? (
        <Table
          headers={[
            "Season",
            "Team",
            ...columns.map((key) => (
              <abbr
                key={key}
                title={statLabel(key)}
                aria-label={statLabel(key)}
              >
                {shortStatLabel(key)}
              </abbr>
            )),
          ]}
          rows={seasons
            .filter(
              (season) =>
                Object.keys(seasonStatGroups(season)[category] || {}).length,
            )
            .map((season) => [
              season.display_season || season.season,
              <SeasonTeam
                season={season}
                league={teamLeague}
                teams={teamResource.teams}
              />,
              ...columns.map(
                (key) => seasonStatGroups(season)[category]?.[key],
              ),
            ])}
        />
      ) : (
        <State
          empty={`No ${phase === "postseason" ? "postseason" : phase === "preseason" ? "preseason" : "regular season"} stats.`}
        />
      )}
    </section>
  );
}
function GameLog({ league, id }: { league: string; id: EntityId }) {
  const [season, setSeason] = useState("");
  const [category, setCategory] = useState("");
  const path = playerResource(league, id, "gamelog", { season, category });
  return (
    <Resource<GameLogResponse> key={path} path={path}>
      {(data) => (
        <section className="player-section">
          <h2>Game log</h2>
          <div className="player-filters">
            {data?.seasons && data.seasons.length > 0 && (
              <label className="player-filter">
                Season
                <select
                  value={season || String(data.season)}
                  onChange={(event) => {
                    setSeason(event.target.value);
                    setCategory("");
                  }}
                >
                  {data.seasons.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {data?.categories && data.categories.length > 0 && (
              <label className="player-filter">
                Category
                <select
                  value={category || data.category || ""}
                  onChange={(event) => setCategory(event.target.value)}
                >
                  {data.categories.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
          {data?.games?.length ? (
            <Table
              headers={[
                "Date",
                "Opponent",
                "Result",
                ...list(data.columns).map((column) => (
                  <abbr
                    key={column.key}
                    title={column.label}
                    aria-label={column.label}
                  >
                    {shortStatLabel(column.label)}
                  </abbr>
                )),
              ]}
              rows={data.games.map((game) => [
                dateLabel(game.date),
                [game.location, game.opponent?.abbreviation]
                  .filter(Boolean)
                  .join(" "),
                <LogResult result={game.result} score={game.score} />,
                ...list(data.columns).map((column) => game.stats?.[column.key]),
              ])}
            />
          ) : (
            <State empty="No games for this selection." />
          )}
        </section>
      )}
    </Resource>
  );
}
export function FighterHistory({
  data,
  career = false,
}: {
  data: FightHistoryResponse | null;
  career?: boolean;
}) {
  if (career)
    return (
      <section className="player-section">
        <h2>Career stats</h2>
        {data?.careerStats?.length ? (
          <dl className="player-bio">
            {data.careerStats.map((stat) => (
              <div key={stat.key}>
                <dt title={stat.description}>{stat.label}</dt>
                <dd>{stat.value}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <State empty="No career stats." />
        )}
      </section>
    );
  return (
    <section className="player-section">
      <h2>Fight log</h2>
      {data?.fights?.length ? (
        <Table
          headers={[
            "Date",
            "Event",
            "Opponent",
            "Result",
            "Method",
            "Round",
            "Time",
          ]}
          rows={data.fights.map((fight) => [
            dateLabel(fight.date),
            fight.eventName || fight.eventShortName,
            <PlayerLink league="ufc" id={fight.opponent?.id}>
              {fight.opponent?.name || fight.opponent?.shortName || "TBD"}
            </PlayerLink>,
            <LogResult result={fight.result} />,
            fight.method,
            fight.round,
            fight.time,
          ])}
        />
      ) : (
        <State empty="No fight history." />
      )}
    </section>
  );
}
export function PlayerProfile({
  player,
  league,
  id,
  tab = "overview",
  onTabChange,
}: {
  player: PlayerProfileData;
  league: string;
  id: EntityId;
  tab?: string;
  onTabChange?: MouseEventHandler<HTMLAnchorElement>;
}) {
  const fighter = playerApiLeague(league) === "mma";
  const tabs = fighter
    ? [
        ["overview", "Overview"],
        ["career", "Career Stats"],
        ["fightlog", "Fight Log"],
      ]
    : [
        ["overview", "Overview"],
        ["stats", "Season Stats"],
        ...([
          "nba",
          "wnba",
          "mcbb",
          "wcbb",
          "nfl",
          "cfb",
          "mlb",
          "nhl",
        ].includes(playerApiLeague(league) ?? "")
          ? [["gamelog", "Game Log"]]
          : []),
      ];
  const active = tabs.some(([value]) => value === tab) ? tab : "overview";
  const visited = useVisitedTabs(active);
  const name =
    player.full_name ||
    [player.first_name, player.last_name].filter(Boolean).join(" ") ||
    player.short_name ||
    (fighter ? "Unknown Fighter" : "Unknown Player");
  const team =
    player.team_id && !fighter && hasLeague(league)
      ? teamIdentity({ id: player.team_id }, league)
      : null;
  return (
    <>
      <header className="player-heading">
        {team?.logo && (
          <div className="player-team-watermark" aria-hidden="true">
            <TeamLogo team={{ id: player.team_id }} league={league} />
          </div>
        )}
        <div className="player-portrait">
          <span aria-hidden="true">
            {name
              .split(/\s+/)
              .map((part) => part[0])
              .slice(0, 2)
              .join("")}
          </span>
          <Image src={player.headshot_url} alt={`${name} headshot`} />
        </div>
        <div className="player-identity">
          {fighter && <p className="eyebrow">UFC</p>}
          <h1>{name}</h1>
          {fighter && player.nickname && <p>&quot;{player.nickname}&quot;</p>}
          <p>
            {[
              player.position || player.weight_class_text,
              player.jersey_number != null ? `#${player.jersey_number}` : null,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
          {team && (
            <p className="player-team-name">
              {team.shortName === "TBD" ? "" : team.shortName}
            </p>
          )}
          {fighter && player.citizenship && <p>{player.citizenship}</p>}
        </div>
        {fighter && player.flag_url && (
          <Image
            className="player-country-flag"
            src={player.flag_url}
            alt={`${player.citizenship || "Country"} flag`}
          />
        )}
      </header>
      <nav
        className="player-tabs"
        aria-label={
          fighter ? "Fighter profile sections" : "Player profile sections"
        }
      >
        <NavLinks activeKey={active} className="player-tab-links">
          {tabs.map(([value, label]) => (
            <Link
              key={value}
              to={`${playerHref(league, id)}&tab=${value}`}
              aria-current={active === value ? "page" : undefined}
              onClick={onTabChange}
            >
              {label}
            </Link>
          ))}
        </NavLinks>
      </nav>
      <div hidden={active !== "overview"}>
        {visited.includes("overview") && (
          <PlayerOverview player={player} fighter={fighter} />
        )}
      </div>
      {fighter ? (
        <div hidden={active === "overview"}>
          {visited.some(
            (value) => value === "career" || value === "fightlog",
          ) && (
            <Resource<FightHistoryResponse>
              path={playerResource(league, id, "fightlog")}
            >
              {(data) => (
                <FighterHistory data={data} career={active === "career"} />
              )}
            </Resource>
          )}
        </div>
      ) : (
        <>
          <div hidden={active !== "stats"}>
            {visited.includes("stats") && (
              <Resource<PlayerStatsResponse>
                path={playerResource(league, id, "stats")}
              >
                {(data) => (
                  <>
                    <PlayerSeasonStats data={data} league={league} />
                    {data?.collegeStats?.seasons &&
                      data.collegeStats.seasons.length > 0 && (
                        <section className="player-college-stats">
                          <h2>College career</h2>
                          <PlayerSeasonStats
                            data={data.collegeStats}
                            league={data.collegeStats.league || league}
                          />
                        </section>
                      )}
                  </>
                )}
              </Resource>
            )}
          </div>
          <div hidden={active !== "gamelog"}>
            {visited.includes("gamelog") && <GameLog league={league} id={id} />}
          </div>
        </>
      )}
    </>
  );
}
function PlayerData({
  league,
  id,
  search,
}: {
  league: string;
  id: EntityId;
  search: string;
}) {
  return (
    <Resource<{
      player?: PlayerProfileData;
      playerId?: EntityId;
      league?: string;
    }>
      path={playerResource(league, id)}
    >
      {(data) =>
        data?.player ? (
          <PlayerProfile
            key={`${data.league || league}:${data.playerId || id}`}
            player={data.player}
            league={data.league || league}
            id={data.playerId || id}
            tab={new URLSearchParams(search).get("tab") || "overview"}
          />
        ) : (
          <State empty="Profile not found." />
        )
      }
    </Resource>
  );
}
export default function Player({ search = "", fighter = false }) {
  const params = new URLSearchParams(search),
    league = fighter ? "ufc" : params.get("league"),
    id = params.get("id");
  if (!league || !playerApiLeague(league) || !validPlayerId(id))
    return (
      <section className="leagues-page">
        <h1>{fighter ? "Fighter" : "Player"} not found</h1>
      </section>
    );
  return (
    <section className="leagues-page league-detail player-detail">
      <PlayerData
        key={`${league}:${id}`}
        league={league}
        id={id}
        search={search}
      />
    </section>
  );
}
