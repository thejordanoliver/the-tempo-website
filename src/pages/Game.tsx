import type { GameResponse } from "../types/sports.ts";
import { useState } from "react";

import GameHeader from "../components/games/GameHeader.tsx";
import GameLeaders from "../components/games/GameLeaders.tsx";
import GameLocation from "../components/games/GameLocation.tsx";
import GameStats from "../components/games/GameStats.tsx";
import GameSummary from "../components/games/GameSummary.tsx";
import LineScore from "../components/games/LineScore.tsx";
import { State } from "../components/ui/State.tsx";
import { leagueSports } from "../data/leagues/leagues.ts";
import { useResource } from "../hooks/useResource.ts";
const sports = Object.fromEntries(
  Object.entries(leagueSports).filter(([, sport]) =>
    [
      "basketball",
      "football",
      "baseball",
      "hockey",
      "soccer",
      "volleyball",
    ].includes(sport),
  ),
);
function GameData({ id, league }: { id: string; league: string }) {
  const [version, setVersion] = useState(0),
    { data, loading, error } = useResource<GameResponse>(
      `/api/${sports[league]}/details?league=${league}&gameId=${id}`,
      version,
      { kind: "game", payload: { sport: sports[league], league, gameId: id } },
    );
  const score = data?.score,
    details = data?.details || {};
  return (
    <>
      <State
        loading={loading}
        error={
          error ||
          (!loading && !score?.home ? "Game details unavailable." : null)
        }
        onRetry={() => setVersion((v) => v + 1)}
      />
      {!loading && !error && score?.home && score?.away && (
        <>
          <GameHeader score={score} details={details} league={league} />
          <LineScore score={score} league={league} />
          <GameLeaders score={score} league={league} />
          <GameStats score={score} league={league} />
          <GameSummary score={score} league={league} />
          <GameLocation details={details} />
        </>
      )}
    </>
  );
}
export function formatDate(value: string | number | null | undefined) {
  const date = new Date(value || "");
  return Number.isNaN(date.valueOf()) ? null : date.toLocaleString();
}
export default function Game({ search }: { search: string }) {
  const params = new URLSearchParams(search),
    id = params.get("id"),
    league = params.get("league") || "nba";
  return (
    <div className="detail-page">
      {!id || !/^\d+$/.test(id) || !sports[league] ? (
        <>
          <h1>Game details</h1>
          <State error="Choose a game from Home." />
        </>
      ) : (
        <GameData key={`${id}-${league}`} id={id} league={league} />
      )}
    </div>
  );
}
