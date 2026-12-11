import type { DraftResponse } from "../types/draft.ts";
import { useEffect, useRef, useState, useCallback } from "react";
import { useResource } from "./useResource.ts";
/** Keep the current board visible during live refreshes; pause while the page is hidden. */
export function useDraftResource(league: string, season: number) {
  const [version, setVersion] = useState(0);
  const snapshot = useRef<{ key: string; data: DraftResponse } | null>(null);
  const key = `${league}:${season}`;
  const resource = useResource<DraftResponse>(
    `/api/draft/${league}/${season}`,
    version,
  );
  if (resource.data) snapshot.current = { key, data: resource.data };
  const data =
    resource.data ??
    (snapshot.current?.key === key ? snapshot.current.data : null);
  const refresh = useCallback(() => setVersion((value) => value + 1), []);
  useEffect(() => {
    if (!data?.isLive || data.isComplete || resource.loading || resource.error)
      return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const schedule = () => {
      clearTimeout(timer);
      if (document.visibilityState === "visible")
        timer = setTimeout(refresh, 10000);
    };
    schedule();
    document.addEventListener("visibilitychange", schedule);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [data, resource.loading, resource.error, refresh]);
  return { ...resource, data, loading: resource.loading && !data, refresh };
}
