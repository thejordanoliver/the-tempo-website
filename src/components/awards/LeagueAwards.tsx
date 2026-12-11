import type { ArchiveEntry } from "../../types/awards.ts";
import type { ScoreValue, TeamIdentity } from "../../types/sports.ts";
import type { AwardsResponse } from "../../types/awards.ts";
import { useState } from "react";
import { useResource } from "../../hooks/useResource.ts";
import { AWARD_CONFIG } from "../../data/leagues/awardConfig.ts";
import {
  rankAwardSchools,
  awardWinnerEntry,
  championEntry,
} from "../../data/leagues/awardEntries.ts";
import AwardArchive, { AwardLeaders } from "./AwardArchive.tsx";
import "./LeagueAwards.css";
const championshipTitles: Record<string, string> = {
  cfb: "College Football Champions",
  wnba: "WNBA Champions",
  mcbb: "Men’s College Basketball Champions",
  wcbb: "Women’s College Basketball Champions",
  nba: "NBA Champions",
  nfl: "Super Bowl Champions",
  mlb: "World Series Champions",
  nhl: "Stanley Cup Champions",
  mch: "Men’s College Hockey National Champions",
  wch: "Women’s College Hockey National Champions",
};
export function awardArchiveData(
  data: AwardsResponse | null,
  view: string,
  category: string | undefined,
  league: string,
): {
  entries: ArchiveEntry[];
  title: string;
  nameLabel: string;
  valueLabel: string;
  emptyMessage: string;
  leaders: { team?: TeamIdentity; value?: ScoreValue }[];
  metric: string;
} {
  if (view === "champions") {
    const response = Array.isArray(data) ? null : data;
    const seasons = Array.isArray(response?.seasons) ? response.seasons : [];
    const top = Array.isArray(response?.topChampions)
      ? response.topChampions
      : Array.isArray(response?.champions)
        ? response.champions.slice(0, 3)
        : [];
    return {
      title: championshipTitles[league] ?? "Champions",
      nameLabel: "Team",
      valueLabel: "Season",
      emptyMessage: "No championships recorded yet.",
      entries: seasons.map((row) => championEntry(row, league)),
      leaders: top.map((row) => ({
        team: row.team,
        value: row.totalChampionships,
      })),
      metric: "championships",
    };
  }
  if (view === "teams") {
    const schools = rankAwardSchools(Array.isArray(data) ? data : []);
    return {
      title: "Awards by team",
      nameLabel: "Team",
      valueLabel: "Awards",
      emptyMessage: "No teams have recorded this award.",
      entries: schools.map(({ team, totalAwards }) => ({
        key: String(team.id),
        name: team.name || team.shortName || "Unknown team",
        team,
        value: String(totalAwards),
      })),
      leaders: schools
        .slice(0, 3)
        .map((row) => ({ team: row.team, value: row.totalAwards })),
      metric: "awards",
    };
  }
  const rows = Array.isArray(data)
    ? data
    : Array.isArray(data?.data)
      ? data.data
      : Object.entries(data ?? {}).flatMap(([type, value]) =>
          Array.isArray(value)
            ? value.map((row) => ({ ...row, awardType: row.awardType ?? type }))
            : [],
        );
  return {
    title: "Winners by season",
    nameLabel: "Winner",
    valueLabel: "Season",
    emptyMessage: "No winners recorded for this award.",
    entries: rows
      .filter((row) => row.awardType === category)
      .map((row, index) =>
        awardWinnerEntry(
          { ...row, playerName: row.playerName ?? row.player_name },
          index,
        ),
      ),
    leaders: [],
    metric: "awards",
  };
}
export function AwardResults({
  data,
  view,
  category,
  league,
}: {
  data: AwardsResponse | null;
  view: string;
  category?: string;
  league: string;
}) {
  const archive = awardArchiveData(data, view, category, league);
  return (
    <>
      <AwardLeaders
        leaders={archive.leaders}
        metric={archive.metric}
        league={league}
      />
      <AwardArchive {...archive} league={league} />
    </>
  );
}
export default function LeagueAwards({ league }: { league: string }) {
  const [selectedView, setView] = useState("players");
  const [categoryValue, setCategory] = useState<string>();
  const [version, setVersion] = useState(0);
  const config = AWARD_CONFIG[league] ?? [];
  const category =
    config.find((award) => award.value === categoryValue) ?? config[0];
  const college = ["cfb", "mcbb", "wcbb"].includes(league);
  const championshipOnly = ["mch", "wch"].includes(league);
  const view = championshipOnly ? "champions" : selectedView;
  const path =
    view === "champions"
      ? `/api/champions/${encodeURIComponent(league)}`
      : view === "teams"
        ? `/api/${league}/award-seasons/schools?type=${encodeURIComponent(category?.value ?? "all")}`
        : `/api/${league}/award-seasons?type=all`;
  const resource = useResource<AwardsResponse>(path, version);
  return (
    <section className="league-awards" aria-label="Awards archive">
      {!championshipOnly ? (
        <div className="award-controls">
          <div
            role="group"
            aria-label="Awards view"
            className="award-view-tabs"
          >
            {[
              ["players", "Players"],
              ["champions", "Championships"],
              ...(college ? [["teams", "Teams"]] : []),
            ].map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={view === value}
                onClick={() => setView(value)}
              >
                {label}
              </button>
            ))}
          </div>
          {view !== "champions" && category ? (
            <select
              aria-label="Choose award"
              value={category.value}
              onChange={(event) => setCategory(event.target.value)}
            >
              {config.map((award) => (
                <option key={award.value} value={award.value}>
                  {award.title}
                </option>
              ))}
            </select>
          ) : null}
        </div>
      ) : null}
      {resource.loading ? (
        <div
          className="award-skeleton"
          aria-label="Loading awards"
          aria-busy="true"
        >
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i}>
              <span />
              <span />
            </div>
          ))}
        </div>
      ) : resource.error ? (
        <div className="award-state" role="status">
          <p>Couldn’t load awards.</p>
          <button
            type="button"
            onClick={() => setVersion((value) => value + 1)}
          >
            Try again
          </button>
        </div>
      ) : (
        <AwardResults
          data={resource.data}
          view={view}
          category={category?.value}
          league={league}
        />
      )}
    </section>
  );
}
