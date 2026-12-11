import type { RosterResponse } from "../data/teams/roster.ts";
import type { Conference } from "../data/leagues/conferences.ts";
import type { ForumPost } from "../components/forums/ForumPosts.tsx";
import type { ReactNode } from "react";
import type { LeagueId, ScoreboardResponse } from "../data/leagues/leagues.ts";
import type {
  EntityId,
  GameStat,
  NewsResponse,
  ScoreboardGame,
  ScoreValue,
  TeamIdentity,
  Venue,
} from "../types/sports.ts";
import type { StandingsResponse } from "../types/standings.ts";
import TeamRoster, { RosterSkeleton } from "../components/teams/TeamRoster.tsx";
import { useEffect, useState } from "react";

import GameLocation from "../components/games/GameLocation.tsx";
import ConferenceBadge from "../components/leagues/ConferenceBadge.tsx";
import { State } from "../components/ui/State.tsx";
import { Table } from "../components/ui/Table.tsx";
import { useResource } from "../hooks/useResource.ts";
import "../components/leagues/League.css";
import { LeagueNews } from "../components/leagues/LeagueNews.tsx";
import { LeagueRecords } from "../components/leagues/LeagueRecords.tsx";
import { LeagueScores } from "../components/leagues/LeagueScores.tsx";
import { LeagueStandings } from "../components/leagues/LeagueStandings.tsx";
import "../components/teams/Team.css";
import { Link, navigate } from "../app/router.tsx";
import TeamLogo from "../components/teams/TeamLogo.tsx";
import { favoriteLeagues } from "../data/leagues/favoriteLeagues.ts";
import { defaultSeason } from "../data/leagues/leagues.ts";
import {
  hasTeamLeague,
  teamResource,
  teamTabs,
  teamConferenceStandings,
} from "../data/teams/teams.ts";
const list = <T,>(value?: T[]): T[] => (Array.isArray(value) ? value : []);
const label = (value: string) => value[0].toUpperCase() + value.slice(1);
interface TeamPageDetails extends TeamIdentity {
  recordSummary?: string;
  standingSummary?: string;
  location?: string;
  established?: string | number;
  conference?: Conference;
  coach?: { firstName?: string; lastName?: string };
  championships?: { notes?: string; season?: ScoreValue }[];
  venue?: Venue;
}
interface TeamPanelData
  extends NewsResponse,
    Pick<ScoreboardResponse, "games">,
    StandingsResponse,
    RosterResponse {
  posts?: ForumPost[];
  team?: TeamPageDetails;
  months?: { games?: ScoreboardGame[] }[];
  pagination?: { totalPages?: number };
  stats?: Record<
    string,
    {
      name?: string;
      stats: (GameStat & {
        value?: ScoreValue;
        perGameDisplayValue?: ScoreValue;
        perGameValue?: ScoreValue;
      })[];
    }
  >;
}
function TeamPanel({
  league,
  id,
  tab,
  season,
  page,
  onPage,
  team,
}: {
  league: LeagueId;
  id: string;
  tab: string;
  season: number;
  page: number;
  onPage: (page: number) => void;
  team: TeamPageDetails;
}) {
  const [version, setVersion] = useState(0),
    [month, setMonth] = useState("all");
  const resource = useResource<TeamPanelData>(
      teamResource(league, id, tab, season, page),
      version,
    ),
    { data, loading, error } = resource;
  let content;
  if (tab === "schedule") {
    const games = Array.isArray(data?.games)
      ? data.games
      : list(data?.months).flatMap((group) => list(group.games));
    const months = [
      ...new Set(
        games
          .map((game) => (game.date || game.startDate || "").slice(0, 7))
          .filter(Boolean),
      ),
    ].sort();
    content = (
      <>
        <div className="team-schedule-controls">
          <label>
            Month
            <select
              value={month}
              onChange={(event) => setMonth(event.target.value)}
            >
              <option value="all">Full season</option>
              {months.map((value) => (
                <option key={value} value={value}>
                  {new Date(value + "-15T12:00:00").toLocaleDateString(
                    undefined,
                    { month: "long", year: "numeric" },
                  )}
                </option>
              ))}
            </select>
          </label>
          <p className="page-note">
            {data?.team?.recordSummary} {data?.team?.standingSummary}
          </p>
        </div>
        <LeagueScores
          league={league}
          data={{
            games: games.filter(
              (game) =>
                month === "all" ||
                (game.date || game.startDate || "").startsWith(month),
            ),
          }}
        />
      </>
    );
  } else if (tab === "news") content = <LeagueNews data={data} />;
  else if (tab === "standings")
    content = (
      <LeagueStandings
        data={teamConferenceStandings(data, id)}
        league={league}
        showRankings={false}
      />
    );
  else if (tab === "forum")
    content = <LeagueRecords data={data} tab="forum" league={league} />;
  else if (tab === "roster") {
    content = (
      <TeamRoster
        data={data}
        league={league}
        onRetry={() => setVersion((value) => value + 1)}
      />
    );
  } else if (tab === "stats") {
    const groups = Object.values(data?.stats || {}).filter(
      (group) => list(group?.stats).length,
    );
    content = groups.length ? (
      groups.map((group, index) => (
        <section className="league-table-section" key={index}>
          <h3>{group.name || "Team stats"}</h3>
          <Table
            headers={["Statistic", "Total", "Per game"]}
            rows={group.stats.map((stat) => [
              stat.displayName || stat.name,
              stat.displayValue ?? stat.value,
              stat.perGameDisplayValue ?? stat.perGameValue,
            ])}
          />
        </section>
      ))
    ) : (
      <State empty="No stats for this season." />
    );
  } else
    content = (
      <>
        <dl className="team-info">
          {(
            [
              ["Location", team.location],
              ["Established", team.established],
              [
                "Conference",
                team.conference ? (
                  <ConferenceBadge
                    conference={team.conference}
                    league={league}
                  />
                ) : null,
              ],
              [
                "Coach",
                team.coach
                  ? [team.coach.firstName, team.coach.lastName]
                      .filter(Boolean)
                      .join(" ")
                  : null,
              ],
            ] satisfies [string, ReactNode][]
          )
            .filter(([, value]) => value != null && value !== "")
            .map(([name, value]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{value}</dd>
              </div>
            ))}
        </dl>
        {team.championships && team.championships.length > 0 && (
          <section className="league-table-section">
            <h3>Championships</h3>
            <Table
              headers={[league === "nfl" ? "Super Bowl" : "Season"]}
              rows={team.championships.map((row) => [
                league === "nfl" ? row.notes : row.season,
              ])}
            />
          </section>
        )}
        <GameLocation
          className="home-venue"
          title="Home Venue"
          details={{ venueInfo: team.venue }}
        />
      </>
    );
  const more =
    tab === "news"
      ? (data?.hasMore ?? list(data?.articles).length === 12)
      : tab === "forum"
        ? page < (data?.pagination?.totalPages ?? 0)
        : false;
  return (
    <>
      <div className="league-panel-heading">
        <h2>{label(tab)}</h2>
      </div>
      {tab === "roster" && loading ? (
        <RosterSkeleton />
      ) : (
        <State
          {...resource}
          error={tab === "roster" && error ? "Couldn’t load roster." : error}
          onRetry={() => setVersion((v) => v + 1)}
        />
      )}
      {!loading && !error && content}
      {!loading && !error && (more || page > 1) && (
        <div className="league-pagination">
          <button disabled={page === 1} onClick={() => onPage(page - 1)}>
            Previous
          </button>
          <span>Page {page}</span>
          <button disabled={!more} onClick={() => onPage(page + 1)}>
            Next
          </button>
        </div>
      )}
    </>
  );
}
function TeamData({
  league,
  id,
  search,
  signedIn,
}: {
  league: LeagueId;
  id: string;
  search: string;
  signedIn: boolean;
}) {
  const [version, setVersion] = useState(0),
    resource = useResource<{ team?: TeamPageDetails }>(
      `/api/teams/${league}/${id}`,
      version,
    ),
    team = resource.data?.team;
  useEffect(() => {
    if (team)
      document.title = `${team.fullName || team.name || team.shortName} | Tempo Sports`;
  }, [team]);
  const params = new URLSearchParams(search),
    tabs = teamTabs(league),
    requestedTab = params.get("tab") ?? "",
    tab = tabs.includes(requestedTab) ? requestedTab : "schedule";
  const year = Number(params.get("season")),
    season =
      Number.isInteger(year) &&
      year >= 1900 &&
      year <= new Date().getFullYear() + 2
        ? year
        : defaultSeason(league),
    page = Math.max(
      1,
      Math.min(parseInt(params.get("page") ?? "", 10) || 1, 10000),
    );
  function update(values: Record<string, string | number>) {
    const next = new URLSearchParams(search);
    next.delete("page");
    for (const [key, value] of Object.entries(values))
      next.set(key, String(value));
    navigate(`/team/?${next}`, { replace: true });
  }
  return (
    <section className="leagues-page league-detail team-detail">
      <State
        {...resource}
        empty={
          !resource.loading && !resource.error && !team
            ? "Team not found."
            : null
        }
        onRetry={() => setVersion((v) => v + 1)}
      />
      {team && (
        <>
          <header className="team-heading">
            <TeamLogo team={team} league={league} />
            <div>
              <p className="eyebrow">{favoriteLeagues[league].label}</p>
              <h1>{team.fullName || team.name || team.shortName}</h1>
              <p className="team-header-meta">
                {team.conference && (
                  <ConferenceBadge
                    conference={team.conference}
                    league={league}
                  />
                )}
                {team.conference && team.location && (
                  <span aria-hidden="true">·</span>
                )}
                {team.location && <span>{team.location}</span>}
              </p>
            </div>
          </header>
          <div
            className="league-tabs"
            role="tablist"
            aria-label="Team sections"
          >
            {tabs.map((value, index) => (
              <button
                key={value}
                role="tab"
                id={`team-tab-${value}`}
                aria-selected={tab === value}
                aria-controls="team-panel"
                tabIndex={tab === value ? 0 : -1}
                onClick={() => update({ tab: value })}
                onKeyDown={(event) => {
                  const next =
                    event.key === "ArrowRight"
                      ? (index + 1) % tabs.length
                      : event.key === "ArrowLeft"
                        ? (index + tabs.length - 1) % tabs.length
                        : event.key === "Home"
                          ? 0
                          : event.key === "End"
                            ? tabs.length - 1
                            : null;
                  if (next == null) return;
                  event.preventDefault();
                  update({ tab: tabs[next] });
                  requestAnimationFrame(() =>
                    document.getElementById(`team-tab-${tabs[next]}`)?.focus(),
                  );
                }}
              >
                {label(value)}
              </button>
            ))}
          </div>
          {["schedule", "stats", "standings"].includes(tab) && (
            <label className="team-season">
              Season
              <select
                value={season}
                onChange={(event) => update({ season: event.target.value })}
              >
                {[
                  ...new Set([
                    season,
                    ...Array.from(
                      { length: 25 },
                      (_, index) => new Date().getFullYear() + 1 - index,
                    ),
                  ]),
                ]
                  .sort((a, b) => b - a)
                  .map((value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
              </select>
            </label>
          )}
          <section
            id="team-panel"
            role="tabpanel"
            aria-labelledby={`team-tab-${tab}`}
            tabIndex={0}
          >
            {tab === "forum" && !signedIn ? (
              <div className="page-state">
                <Link to="/login/">Sign in to read discussions</Link>
              </div>
            ) : (
              <TeamPanel
                key={`${league}:${id}:${tab}:${season}:${page}`}
                league={league}
                id={id}
                tab={tab}
                season={season}
                page={page}
                onPage={(value) => update({ page: value })}
                team={team}
              />
            )}
          </section>
        </>
      )}
    </section>
  );
}
export default function Team({ search = "", signedIn = false }) {
  const params = new URLSearchParams(search),
    league = params.get("league"),
    id = params.get("id");
  return hasTeamLeague(league) && id && /^\d+$/.test(id) ? (
    <TeamData
      key={`${league}:${id}`}
      league={league}
      id={id}
      search={search}
      signedIn={signedIn}
    />
  ) : (
    <section className="leagues-page">
      <h1>Team not found</h1>
    </section>
  );
}
