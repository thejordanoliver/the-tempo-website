import type {
  SportsEnvelope,
  SportsSubscription,
} from "../services/liveSportsSocket.ts";
import { useEffect, useRef } from "react";

import { sportsLiveClient } from "../services/liveSportsSocket.ts";

/** Replaces subscriptions with the route/date selection and rejects queued old updates. */
type LiveOptions<T> = {
  enabled?: boolean;
  onUpdate: (data: T, envelope: SportsEnvelope) => void;
} & (Partial<SportsSubscription> & { subscriptions?: SportsSubscription[] });

export default function useLiveSportsSubscription<T>({
  enabled = true,
  kind,
  payload,
  subscriptions,
  onUpdate,
}: LiveOptions<T>) {
  const callback = useRef(onUpdate);
  useEffect(() => {
    callback.current = onUpdate;
  }, [onUpdate]);
  const key = JSON.stringify(subscriptions ?? [{ kind, payload }]);
  useEffect(() => {
    if (!enabled) return;
    let active = true;
    const selected: SportsSubscription[] = JSON.parse(key);
    const unsubscribes = selected.map((subscription) =>
      sportsLiveClient.subscribe({
        ...subscription,
        onUpdate: (data, envelope) => {
          if (active) callback.current(data as T, envelope);
        },
      }),
    );
    return () => {
      active = false;
      unsubscribes.forEach((unsubscribe) => unsubscribe());
    };
  }, [enabled, key]);
}
