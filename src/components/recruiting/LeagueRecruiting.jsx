import { useMemo, useState } from "react";
import { useResource } from "../../hooks/useResource.js";
import { State } from "../ui/State.jsx";
import {
  normalizeRecruit,
  filterRecruitCommitments,
} from "../../data/recruiting.js";
import RecruitCard from "./RecruitCard.jsx";
import RecruitingTeamCard from "./RecruitingTeamCard.jsx";
import "./Recruiting.css";
export function RecruitingResults({ data, view, league, query = "", team }) {
  const rows = useMemo(() => {
    let items = Array.isArray(data) ? data : [];
    if (view === "recruits") {
      items = items.map(normalizeRecruit);
      if (team) items = filterRecruitCommitments(items, team);
      items = [...items].sort(
        (a, b) =>
          (a.industry_national_rank ?? Infinity) -
            (b.industry_national_rank ?? Infinity) ||
          String(a.name ?? "").localeCompare(b.name ?? ""),
      );
    }
    const search = query.trim().toLowerCase();
    return search
      ? items.filter((item) =>
          view === "teams"
            ? Object.values(item).some((value) =>
                String(value ?? "")
                  .toLowerCase()
                  .includes(search),
              )
            : [
                item.name,
                item.position,
                item.committed_team_name,
                item.predicted_team_name,
                item.high_school,
                item.hometown,
                ...(item.predicted_schools ?? []).map((s) => s.team_name),
              ].some((value) =>
                String(value ?? "")
                  .toLowerCase()
                  .includes(search),
              ),
        )
      : items;
  }, [data, view, query, team]);
  return rows.length ? (
    <div
      className="recruit-list"
      aria-label={
        view === "teams" ? "Team recruiting rankings" : "Recruit rankings"
      }
    >
      {rows.map((item, index) =>
        view === "teams" ? (
          <RecruitingTeamCard
            key={item.team_id ?? index}
            item={item}
            league={league}
          />
        ) : (
          <RecruitCard key={item.id ?? index} recruit={item} league={league} />
        ),
      )}
    </div>
  ) : (
    <p className="recruit-empty" role="status">
      {query || team
        ? "No results match your filters."
        : view === "teams"
          ? "No team rankings for this class."
          : "No recruits for this class."}
    </p>
  );
}
export default function LeagueRecruiting({ league, season, onYearChange }) {
  const [view, setView] = useState("recruits");
  const [teamId, setTeamId] = useState("all");
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [version, setVersion] = useState(0);
  const teams = useResource(`/api/teams/${league}`);
  const resource = useResource(
    view === "teams"
      ? `/api/recruits/${league}/team/${season}`
      : `/api/recruits/${league}/${season}`,
    version,
  );
  const teamOptions = [
    ...(Array.isArray(teams.data?.teams) ? teams.data.teams : []),
  ].sort((a, b) =>
    (a.shortName || a.name || "").localeCompare(b.shortName || b.name || ""),
  );
  const selectedTeam =
    teamId === "all"
      ? null
      : teamOptions.find((team) => String(team.id) === teamId);
  const now = new Date().getUTCFullYear();
  return (
    <div className="league-recruiting">
      <div
        className="recruit-view-tabs"
        role="group"
        aria-label="Recruiting view"
      >
        {["recruits", "teams"].map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={view === value}
            onClick={() => {
              setView(value);
              setSearch("");
            }}
          >
            {value === "recruits" ? "Recruits" : "Teams"}
          </button>
        ))}
      </div>
      <div className="recruit-filter-row">
        <button
          className="recruit-search-toggle"
          type="button"
          aria-expanded={searchOpen}
          aria-controls="recruit-search"
          aria-label={
            searchOpen ? "Close recruiting search" : "Search recruiting"
          }
          onClick={() => setSearchOpen(!searchOpen)}
        >
          {searchOpen ? (
            "×"
          ) : (
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <circle cx="10" cy="10" r="6" />
              <path d="m15 15 6 6" />
            </svg>
          )}
        </button>
        <div className="recruit-selects">
          <select
            aria-label="Recruiting class"
            value={season}
            onChange={(event) => onYearChange(event.target.value)}
          >
            {Array.from(
              { length: now + 3 - 2010 + 1 },
              (_, i) => now + 3 - i,
            ).map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
          {view === "recruits" ? (
            <select
              aria-label="Recruiting team"
              value={teamId}
              onChange={(event) => setTeamId(event.target.value)}
            >
              <option value="all">All Teams</option>
              {teamOptions.map((team) => (
                <option key={team.id} value={team.id}>
                  {team.shortName || team.name}
                </option>
              ))}
            </select>
          ) : null}
        </div>
      </div>
      {searchOpen ? (
        <input
          id="recruit-search"
          className="recruit-search"
          type="search"
          autoFocus
          aria-label={view === "teams" ? "Search teams" : "Search recruits"}
          placeholder={
            view === "teams" ? "Search teams..." : "Search recruits..."
          }
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      ) : null}
      {view === "recruits" && teams.error ? (
        <p className="recruit-empty">Unable to load team filters.</p>
      ) : null}
      {resource.loading ? (
        <div
          aria-busy="true"
          aria-label="Loading recruiting rankings"
          className="recruit-list"
        >
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="recruit-card recruit-skeleton">
              <span />
              <span />
              <span />
            </div>
          ))}
        </div>
      ) : (
        <>
          <State
            {...resource}
            onRetry={() => setVersion((value) => value + 1)}
          />
          {!resource.error ? (
            <RecruitingResults
              data={resource.data}
              view={view}
              league={league}
              query={search}
              team={selectedTeam}
            />
          ) : null}
        </>
      )}
    </div>
  );
}
