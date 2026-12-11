import type { EntityId, TeamIdentity } from "../types/sports.ts";
import { useEffect, useState } from "react";

import { hasTeamLeague } from "../data/teams/teams.ts";
import useSessionScope from "./useSessionScope.ts";
import { sessionStore } from "../services/session.ts";

// Fetch each distinct team once, even when several seasons share the same team.
export default function usePlayerTeams(
  league: string,
  ids: (EntityId | undefined)[],
) {
  const scope = useSessionScope();
  const key = JSON.stringify([
    scope,
    league,
    [
      ...new Set(
        ids.filter((id) => /^\d+$/.test(String(id || ""))).map(String),
      ),
    ].sort(),
  ]);
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState<{
    key: string | null;
    teams: Record<string, TeamIdentity>;
    loading: boolean;
    error: string | null;
  }>({
    key: null,
    teams: {},
    loading: true,
    error: null,
  });
  const [, requestLeague, teamIds]: [number, string, string[]] =
    JSON.parse(key);
  const enabled = hasTeamLeague(requestLeague) && teamIds.length > 0;
  function readCached() {
    if (version) return null;
    const teams = teamIds.map(
      (id) =>
        [
          id,
          sessionStore.peek<{ team?: TeamIdentity }>(
            `/api/teams/${requestLeague}/${id}`,
            {
              allowStale: true,
            },
          )?.data?.team,
        ] as const,
    );
    return teams.every((row): row is readonly [string, TeamIdentity] =>
      Boolean(row[1]),
    )
      ? { key, teams: Object.fromEntries(teams), loading: false, error: null }
      : null;
  }
  useEffect(() => {
    const controller = new AbortController();
    if (!enabled) return () => controller.abort();
    const cached = readCached();
    setResult(cached || { key, teams: {}, loading: true, error: null });
    Promise.all(
      teamIds.map(async (id) => {
        const response = await sessionStore.request<{ team?: TeamIdentity }>(
          `/api/teams/${requestLeague}/${id}`,
          {
            cache: version ? "reload" : undefined,
            signal: AbortSignal.any([
              controller.signal,
              AbortSignal.timeout(20000),
            ]),
          },
        );
        if (!response.team)
          throw new Error("Team details are not available yet.");
        return [id, response.team] as const;
      }),
    )
      .then((teams) => {
        if (!controller.signal.aborted)
          setResult({
            key,
            teams: Object.fromEntries(teams),
            loading: false,
            error: null,
          });
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setResult({
            key,
            teams: cached?.teams || {},
            loading: false,
            error: cached
              ? null
              : error.message || "Unable to load team details.",
          });
      });
    return () => controller.abort();
    // key captures the league and distinct IDs, avoiding requests on rerenders.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, enabled, version]);
  const state: {
    teams: Record<string, TeamIdentity>;
    loading: boolean;
    error: string | null;
  } = !enabled
    ? { teams: {}, loading: false, error: null }
    : result.key === key
      ? result
      : readCached() || { teams: {}, loading: true, error: null };
  return {
    teams: state.teams,
    loading: state.loading,
    error: state.error,
    retry: () => setVersion((value) => value + 1),
  };
}
