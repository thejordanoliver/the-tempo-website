import { useState } from "react";
import { useDraftResource } from "../../hooks/useDraftResource.ts";
import { State } from "../ui/State.tsx";
import {
  currentDraftPick,
  filterDraftPicks,
  getDefaultDraftYear,
} from "../../data/leagues/draft.ts";
import DraftList from "./DraftList.tsx";
import DraftProspectBoard from "./DraftProspectBoard.tsx";
import DraftNews from "./DraftNews.tsx";
export default function LeagueDraft({
  league,
  season,
  onYearChange,
}: {
  league: string;
  season: number;
  onYearChange: (season: string) => void;
}) {
  const [view, setView] = useState("Draft List");
  const [round, setRound] = useState("all");
  const [team, setTeam] = useState("all");
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const resource = useDraftResource(league, season);
  const data = resource.data ?? {};
  const picks = Array.isArray(data.picks) ? data.picks : [];
  const teams = Array.isArray(data.teams) ? data.teams : [];
  const rounds = [...new Set(picks.map((pick) => pick.round))].sort(
    (a, b) => a - b,
  );
  const filtered = filterDraftPicks(data, { team, round, search, league });
  const max = getDefaultDraftYear(league);
  const years = Array.from({ length: 25 }, (_, i) => max - i);
  if (!years.includes(Number(season))) years.unshift(Number(season));
  return (
    <div className="league-draft">
      <div role="group" aria-label="Draft view" className="draft-view-tabs">
        {["Draft List", "Draft Board", "Draft News"].map((tab) => (
          <button
            type="button"
            key={tab}
            aria-pressed={view === tab}
            onClick={() => setView(tab)}
          >
            {tab}
          </button>
        ))}
      </div>
      {view === "Draft List" ? (
        <>
          <div className="draft-filter-row">
            <button
              type="button"
              className="draft-search-toggle"
              aria-label={searchOpen ? "Close draft search" : "Search draft"}
              aria-expanded={searchOpen}
              aria-controls="draft-search"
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
            <div className="draft-selects">
              <select
                aria-label="Draft year"
                value={season}
                onChange={(e) => onYearChange(e.target.value)}
              >
                {years.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
              <select
                aria-label="Draft round"
                value={round}
                onChange={(e) => setRound(e.target.value)}
              >
                <option value="all">All Rounds</option>
                {rounds.map((value) => (
                  <option key={value} value={value}>
                    Round {value}
                  </option>
                ))}
              </select>
              <select
                aria-label="Draft team"
                value={team}
                onChange={(e) => setTeam(e.target.value)}
              >
                <option value="all">All Teams</option>
                {[...teams]
                  .sort((a, b) => String(a.name).localeCompare(String(b.name)))
                  .map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name || item.displayName}
                    </option>
                  ))}
              </select>
            </div>
          </div>
          {searchOpen ? (
            <input
              id="draft-search"
              type="search"
              className="draft-search"
              aria-label="Search draft picks"
              placeholder="Search players, positions, teams..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              autoFocus
            />
          ) : null}
        </>
      ) : null}
      {resource.loading && !resource.data ? (
        <div
          className="draft-skeleton"
          aria-busy="true"
          aria-label="Loading draft"
        >
          {[0, 1, 2, 3].map((i) => (
            <div key={i}>
              <span />
              <span />
            </div>
          ))}
        </div>
      ) : resource.error ? (
        <State {...resource} onRetry={resource.refresh} />
      ) : view === "Draft Board" ? (
        <DraftProspectBoard
          current={data.current}
          league={league}
          isLive={data.isLive}
        />
      ) : view === "Draft News" ? (
        <DraftNews items={data.breakingNews} />
      ) : filtered.length ? (
        <DraftList
          data={{
            ...data,
            picks: filtered,
            current: { ...data.current, pickId: currentDraftPick(data) },
          }}
          league={league}
        />
      ) : (
        <p className="draft-state" role="status">
          {team !== "all" || round !== "all" || search
            ? "No draft picks match your filters."
            : "No draft picks for this year."}
        </p>
      )}
    </div>
  );
}
