import type { SportsSubscription } from "../services/liveSportsSocket.ts";
import { useEffect, useRef, useState } from "react";

import { sessionStore } from "../services/session.ts";
import useSessionScope from "./useSessionScope.ts";
import useLiveSportsSubscription from "./useLiveSportsSubscription.ts";

export interface ResourceState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

export function useResource<T>(
  path: string | null,
  version = 0,
  liveSubscription: SportsSubscription | null = null,
): ResourceState<T> {
  const scope = useSessionScope();
  const key = JSON.stringify([path, version, scope]);
  const cached = () =>
    version ? null : sessionStore.peek<T>(path, { allowStale: true });
  const initial = () => {
    const hit = cached();
    return { key, data: hit ? hit.data : null, loading: !hit, error: null };
  };
  const liveKey = useRef<string | null>(null);
  const [state, setState] = useState<ResourceState<T> & { key: string }>(
    initial,
  );
  useLiveSportsSubscription<T>({
    enabled: Boolean(liveSubscription),
    ...liveSubscription,
    onUpdate(data) {
      if (path) sessionStore.cacheResponse(path, data);
      liveKey.current = key;
      setState({ key, data, loading: false, error: null });
    },
  });
  useEffect(() => {
    const controller = new AbortController();
    liveKey.current = null;
    const hit = cached();
    setState({ key, data: hit ? hit.data : null, loading: !hit, error: null });
    sessionStore
      .request<T>(path ?? "", {
        cache: version ? "reload" : undefined,
        signal: AbortSignal.any([
          controller.signal,
          AbortSignal.timeout(20000),
        ]),
      })
      .then((data) => {
        if (!controller.signal.aborted && liveKey.current !== key)
          setState({ key, data, loading: false, error: null });
      })
      .catch((error) => {
        if (!controller.signal.aborted && liveKey.current !== key)
          setState({
            key,
            data: hit ? hit.data : null,
            loading: false,
            error: hit ? null : error.message,
          });
      });
    return () => controller.abort();
  }, [path, version, key]);
  const { key: _key, ...result } = state;
  return state.key === key
    ? result
    : (() => {
        const { key: _ignored, ...next } = initial();
        return next;
      })();
}
