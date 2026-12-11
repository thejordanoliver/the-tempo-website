import type { DraftNewsItem } from "../../types/draft.ts";
function relativeTime(value?: string) {
  const timestamp = Date.parse(value ?? "");
  if (!Number.isFinite(timestamp)) return "";
  const seconds = Math.round((timestamp - Date.now()) / 1000);
  const units: [Intl.RelativeTimeFormatUnit, number] =
    Math.abs(seconds) < 60
      ? ["second", 1]
      : Math.abs(seconds) < 3600
        ? ["minute", 60]
        : Math.abs(seconds) < 86400
          ? ["hour", 3600]
          : ["day", 86400];
  return new Intl.RelativeTimeFormat("en", { numeric: "auto" }).format(
    Math.round(seconds / units[1]),
    units[0],
  );
}
export default function DraftNews({ items }: { items?: DraftNewsItem[] }) {
  const news = Array.isArray(items) ? items : [];
  return news.length ? (
    <section className="draft-news">
      <h3>Headlines</h3>
      <div
        className="draft-news-strip"
        tabIndex={0}
        aria-label="Draft headlines. Scroll horizontally."
      >
        {news.map((item, index) => (
          <article key={item.id ?? index}>
            <h4>{item.title || item.headline}</h4>
            <time dateTime={item.timestamp}>
              {relativeTime(item.timestamp)}
            </time>
          </article>
        ))}
      </div>
    </section>
  ) : (
    <div className="draft-state">No draft news for this season.</div>
  );
}
