import type { LeagueId } from "../../data/leagues/leagues.ts";
import type {
  RankingsResponse,
  StandingsResponse,
} from "../../types/standings.ts";
import type { ResourceState } from "../../hooks/useResource.ts";
import { useState } from "react";

import { collegeStandingsOptions } from "../../data/leagues/collegeStandings.ts";
import { useResource } from "../../hooks/useResource.ts";
import { State } from "../ui/State.tsx";
import LeagueControlSlot from "./LeagueControlSlot.tsx";
import { LeagueRecords } from "./LeagueRecords.tsx";
import StandingsTables from "./StandingsTables.tsx";
export default function CollegeRankings({
  league,
  data,
}: {
  league: LeagueId;
  data: StandingsResponse | null;
}) {
  const [version, setVersion] = useState(0);
  const resource = useResource<RankingsResponse>(
    `/api/standings/${league}/rankings`,
    version,
  );
  return (
    <StandingsFilter
      league={league}
      data={data}
      rankings={resource.data}
      resource={resource}
      onRetry={() => setVersion((v) => v + 1)}
    />
  );
}
export function StandingsFilter({
  league,
  data,
  rankings,
  resource = {},
  onRetry,
}: {
  league: LeagueId;
  data: StandingsResponse | null;
  rankings: RankingsResponse | null;
  resource?: Partial<ResourceState<RankingsResponse>>;
  onRetry?: () => void;
}) {
  const [selection, setSelection] = useState("");
  const { options, defaultValue } = collegeStandingsOptions(
    data,
    rankings,
    league,
  );
  const selected =
    options.find((option) => option.value === (selection || defaultValue)) ||
    options.find((option) => option.value === defaultValue);
  if (!selected) return null;
  const conferenceData =
    selected.kind === "conference"
      ? {
          ...data,
          conferences: data?.conferences?.length ? [selected.group] : [],
          groups: data?.conferences?.length
            ? []
            : [{ ...selected.group, children: [] }],
          standings: [],
        }
      : data;
  return (
    <section aria-label="College standings and polls">
      <LeagueControlSlot>
        <div className="league-controls" style={{ display: "contents" }}>
          <label>
            Standings / poll
            <select
              value={selected.value}
              onChange={(event) => setSelection(event.target.value)}
            >
              {options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </LeagueControlSlot>
      <State {...resource} onRetry={onRetry} />
      {selected.kind === "poll" ? (
        <>
          <p className="page-note">
            Latest available poll
            {selected.poll.date
              ? ` · ${new Date(selected.poll.date).toLocaleDateString()}`
              : ""}
          </p>
          <LeagueRecords
            data={{ rankings: [selected.poll] }}
            tab="rankings"
            league={league}
          />
        </>
      ) : (
        (!resource.loading || selection) && (
          <StandingsTables data={conferenceData} league={league} />
        )
      )}
    </section>
  );
}
