import type { ScoreboardResponse } from "./leagues.ts";
export function ufcEventOptions(
  data: ScoreboardResponse | null,
  now = Date.now(),
) {
  const events = (Array.isArray(data?.events) ? data.events : []).filter(
    (event) => event.id != null,
  );
  const sorted = [...events].sort(
    (a, b) =>
      new Date(a.date || a.startDate || "").getTime() -
      new Date(b.date || b.startDate || "").getTime(),
  );
  const preferred =
    sorted.find(
      (event) =>
        event.status?.type?.state === "in" || event.status?.state === "in",
    ) ||
    sorted.find(
      (event) => new Date(event.date || event.startDate || "").getTime() >= now,
    ) ||
    sorted.at(-1);
  return { events: sorted, defaultId: preferred ? String(preferred.id) : "" };
}
