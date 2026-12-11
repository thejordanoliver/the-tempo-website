import type { RecordsResponse } from "../components/leagues/LeagueRecords.tsx";
import type { LeadersResponse } from "../components/leagues/LeagueStats.tsx";
import type { CSSProperties } from "react";
import type { LeagueId, PlayoffResponse } from "../data/leagues/leagues.ts";
import type { SportsSubscription } from "../services/liveSportsSocket.ts";
import type { PlayoffRound } from "../types/playoffs.ts";
import type { NewsResponse } from "../types/sports.ts";
import type { StandingsResponse } from "../types/standings.ts";
import LeagueDraft from "../components/leagues/LeagueDraft.tsx";
import { getDefaultDraftYear } from "../data/leagues/draft.ts";
import LeagueAwards from "../components/awards/LeagueAwards.tsx";
import LeagueRecruiting from "../components/recruiting/LeagueRecruiting.tsx";
import LeaguePlayoffs from "../components/leagues/LeaguePlayoffs.tsx";
import { useState } from "react";

import { Link, navigate } from "../app/router.tsx";
import FootballScores from "../components/leagues/FootballScores.tsx";
import { LeagueLogo } from "../components/leagues/LeagueLogo.tsx";
import { LeagueNews } from "../components/leagues/LeagueNews.tsx";
import { LeagueRecords } from "../components/leagues/LeagueRecords.tsx";
import { LeagueScores } from "../components/leagues/LeagueScores.tsx";
import { LeagueStandings } from "../components/leagues/LeagueStandings.tsx";
import { LeagueStats } from "../components/leagues/LeagueStats.tsx";
import UFCEvents from "../components/mma/UFCEvents.tsx";
import GameDatePicker from "../components/ui/GameDatePicker.tsx";
import { State } from "../components/ui/State.tsx";
import { favoriteLeagues } from "../data/leagues/favoriteLeagues.ts";
import {
  hasLeague,
  leagueHref,
  leagueTabs,
  leagueSports,
  leagueResource,
  defaultSeason,
} from "../data/leagues/leagues.ts";
import { useResource } from "../hooks/useResource.ts";
import { localDate } from "../utils/dates.ts";
import "../components/leagues/League.css";

const yearTabs = [
  "standings",
  "stats",
  "draft",
  "recruits",
  "awards",
  "playoffs",
  "bracket",
  "transactions",
  "rankings",
];
const label = (tab: string) =>
  tab === "stats" ? "Stats" : tab[0].toUpperCase() + tab.slice(1);
type LeaguePanelData = Omit<PlayoffResponse, "rounds" | "data"> &
  NewsResponse &
  StandingsResponse &
  RecordsResponse &
  LeadersResponse & {
    rounds?: PlayoffRound[];
    pagination?: { totalPages?: number };
    pageCount?: number;
  };
interface ResourcePanelProps {
  path: string | null;
  league: LeagueId;
  tab: string;
  page: number;
  onPageChange: (page: number) => void;
  season: number;
  conference: string;
  onConferenceChange: (id: string) => void;
  eventId: string | null;
  onEventChange: (id: string) => void;
}
function ResourcePanel({
  path,
  league,
  tab,
  page,
  onPageChange,
  season,
  conference,
  onConferenceChange,
  eventId,
  onEventChange,
}: ResourcePanelProps) {
  const [version, setVersion] = useState(0);
  const liveParams = Object.fromEntries(
    new URL(path ?? "", "https://tempo.invalid").searchParams,
  );
  const liveSubscription: SportsSubscription | null = [
    "scores",
    "fights",
  ].includes(tab)
    ? {
        kind: "scoreboard",
        payload: { sport: leagueSports[league], league, ...liveParams },
      }
    : null;
  const resource = useResource<LeaguePanelData>(
      path,
      version,
      liveSubscription,
    ),
    { data, loading, error } = resource;
  const more =
    tab === "news"
      ? (data?.hasMore ?? data?.articles?.length === 12)
      : tab === "forum"
        ? page < (data?.pagination?.totalPages ?? 0)
        : tab === "transactions"
          ? page < (data?.pageCount ?? 0)
          : false;
  return (
    <>
      {!(league === "ufc" && tab === "fights") && (
        <div className="league-panel-heading">
          <h2>{label(tab)}</h2>
        </div>
      )}
      <State {...resource} onRetry={() => setVersion((value) => value + 1)} />
      {!loading && !error && (
        <>
          {tab === "fights" && league === "ufc" ? (
            <UFCEvents data={data} eventId={eventId} onChange={onEventChange} />
          ) : tab === "scores" && leagueSports[league] === "football" ? (
            <FootballScores
              data={data}
              league={league}
              season={season}
              conference={conference}
              onChange={onConferenceChange}
            />
          ) : tab === "news" ? (
            <LeagueNews data={data} />
          ) : tab === "playoffs" && data?.rounds ? (
            <LeaguePlayoffs data={data} league={league} />
          ) : ["scores", "fights", "playoffs", "bracket"].includes(tab) ? (
            <LeagueScores
              data={data}
              league={league}
              playoffs={["playoffs", "bracket"].includes(tab)}
            />
          ) : tab === "standings" ? (
            <LeagueStandings data={data} league={league} />
          ) : tab === "stats" ? (
            <LeagueStats data={data} league={league} />
          ) : (
            <LeagueRecords data={data} tab={tab} league={league} />
          )}
        </>
      )}
      {["news", "forum", "transactions"].includes(tab) &&
        (page > 1 || more) && (
          <div className="league-pagination" aria-label="Results pages">
            <button
              disabled={loading || page === 1}
              onClick={() => onPageChange(page - 1)}
            >
              Previous
            </button>
            <span aria-live="polite">Page {page}</span>
            <button
              disabled={loading || !more}
              onClick={() => onPageChange(page + 1)}
            >
              Next
            </button>
          </div>
        )}
    </>
  );
}
export default function League({ search = "", signedIn = false }) {
  const params = new URLSearchParams(search),
    league = (params.get("league") || "").toLowerCase();
  if (!hasLeague(league))
    return (
      <section className="leagues-page">
        <h1>League not found</h1>
        <Link to="/leagues/">Browse leagues</Link>
      </section>
    );
  const config = favoriteLeagues[league],
    tabs = leagueTabs(league);
  const requestedTab =
    params.get("tab") === "rankings" ? "standings" : (params.get("tab") ?? "");
  const tab = tabs.includes(requestedTab) ? requestedTab : tabs[0];
  const requestedDate = params.get("date"),
    date =
      requestedDate &&
      /^\d{4}-\d{2}-\d{2}$/.test(requestedDate) &&
      !Number.isNaN(new Date(requestedDate).valueOf())
        ? requestedDate
        : localDate();
  const requestedYear = Number(params.get("season"));
  const season =
    Number.isInteger(requestedYear) &&
    requestedYear >= 1900 &&
    requestedYear <= new Date().getFullYear() + (tab === "recruits" ? 3 : 2)
      ? requestedYear
      : tab === "draft"
        ? getDefaultDraftYear(league)
        : tab === "transactions"
          ? new Date().getFullYear()
          : tab === "recruits"
            ? new Date().getFullYear() + (new Date().getMonth() > 3 ? 1 : 0)
            : defaultSeason(league);
  const page = Math.max(
    1,
    Math.min(Number.parseInt(params.get("page") ?? "", 10) || 1, 10000),
  );
  const requestedWeek = params.get("week") ?? "";
  const week = /^([1-9]|1[0-9]|2[0-2])$/.test(requestedWeek)
    ? requestedWeek
    : leagueSports[league] === "football"
      ? "1"
      : "";
  const requestedType = params.get("seasontype") ?? "";
  const seasonType = ["1", "2", "3"].includes(requestedType)
    ? requestedType
    : "2";
  function update(values: Record<string, string | number | null>) {
    const next: Record<string, string | number | null> =
      Object.fromEntries(params);
    delete next.league;
    delete next.page;
    Object.assign(next, values);
    for (const key of Object.keys(next))
      if (next[key] == null || next[key] === "") delete next[key];
    navigate(
      leagueHref(
        league,
        Object.fromEntries(
          Object.entries(next).map(([key, value]) => [key, String(value)]),
        ),
      ),
    );
  }
  const path =
    league === "ufc" && tab === "fights"
      ? `/api/games/mma/ufc?dates=${season}0101-${season}1231&limit=1000`
      : leagueResource(league, tab, {
          date,
          season,
          page,
          week,
          seasonType,
          conferenceId: params.get("conference"),
        });
  return (
    <section
      className="leagues-page league-detail"
      style={{ "--league-color": config.color } as CSSProperties}
    >
      <header className="league-detail-heading">
        <LeagueLogo league={league} />
        <div>
          <p className="eyebrow">{leagueSports[league]}</p>
          <h1>{config.label}</h1>
        </div>
        <label className="league-switcher">
          League
          <select
            value={league}
            onChange={(event) => navigate(leagueHref(event.target.value))}
          >
            {Object.entries(favoriteLeagues).map(([key, item]) => (
              <option key={key} value={key}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
      </header>
      <div
        className="league-tabs"
        role="tablist"
        aria-label={`${config.label} sections`}
      >
        {tabs.map((item) => (
          <button
            key={item}
            type="button"
            id={`league-tab-${item}`}
            role="tab"
            aria-selected={item === tab}
            aria-controls="league-panel"
            tabIndex={item === tab ? 0 : -1}
            onClick={() => update({ tab: item })}
            onKeyDown={(event) => {
              const current = tabs.indexOf(item),
                index =
                  event.key === "ArrowRight"
                    ? (current + 1) % tabs.length
                    : event.key === "ArrowLeft"
                      ? (current + tabs.length - 1) % tabs.length
                      : event.key === "Home"
                        ? 0
                        : event.key === "End"
                          ? tabs.length - 1
                          : null;
              if (index == null) return;
              event.preventDefault();
              update({ tab: tabs[index] });
              requestAnimationFrame(() =>
                document.getElementById(`league-tab-${tabs[index]}`)?.focus(),
              );
            }}
          >
            {label(item)}
          </button>
        ))}
      </div>
      <div className="league-controls">
        {["scores", "fights"].includes(tab) &&
          leagueSports[league] !== "football" &&
          league !== "ufc" && (
            <GameDatePicker
              date={date}
              onChange={(value) => update({ date: value, week: null })}
            />
          )}
        {((yearTabs.includes(tab) &&
          !["recruits", "awards", "draft"].includes(tab)) ||
          (league === "ufc" && tab === "fights") ||
          (leagueSports[league] === "football" && tab === "scores")) && (
          <label>
            Season
            <select
              value={season}
              onChange={(event) =>
                update({ season: event.target.value, event: null })
              }
            >
              {Array.from(
                { length: 32 },
                (_, index) => new Date().getFullYear() + 2 - index,
              ).map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
              {season < new Date().getFullYear() - 29 && (
                <option value={season}>{season}</option>
              )}
            </select>
          </label>
        )}
        {leagueSports[league] === "football" && tab === "scores" && (
          <>
            <label>
              Week
              <select
                value={week}
                onChange={(event) => update({ week: event.target.value })}
              >
                {Array.from({ length: 22 }, (_, index) => (
                  <option key={index + 1} value={index + 1}>
                    Week {index + 1}
                  </option>
                ))}
              </select>
            </label>
            {week && (
              <label>
                Season type
                <select
                  value={seasonType}
                  onChange={(event) =>
                    update({ seasontype: event.target.value })
                  }
                >
                  <option value="1">Preseason</option>
                  <option value="2">Regular season</option>
                  <option value="3">Postseason</option>
                </select>
              </label>
            )}
          </>
        )}
        <div id="league-extra-controls" style={{ display: "contents" }} />
      </div>
      <section
        id="league-panel"
        role="tabpanel"
        aria-labelledby={`league-tab-${tab}`}
        tabIndex={0}
      >
        {tab === "forum" && !signedIn ? (
          <div className="page-state">
            <Link to="/login/">Sign in to read discussions</Link>
          </div>
        ) : tab === "draft" ? (
          <LeagueDraft
            key={league}
            league={league}
            season={season}
            onYearChange={(value) => update({ season: value })}
          />
        ) : tab === "awards" ? (
          <LeagueAwards key={league} league={league} />
        ) : tab === "recruits" ? (
          <LeagueRecruiting
            key={league}
            league={league}
            season={season}
            onYearChange={(value) => update({ season: value })}
          />
        ) : (
          <ResourcePanel
            key={path}
            path={path}
            eventId={params.get("event")}
            onEventChange={(value) => update({ event: value, date: null })}
            league={league}
            tab={tab}
            page={page}
            season={season}
            conference={params.get("conference") || ""}
            onConferenceChange={(value) => update({ conference: value })}
            onPageChange={(value) => update({ page: value })}
          />
        )}
      </section>
    </section>
  );
}
