import type { CurrentDraft, DraftProspect } from "../../types/draft.ts";
import { Image } from "../ui/Image.tsx";
import { safeURL } from "../../utils/urls.ts";
import { draftPosition } from "../../data/leagues/draft.ts";
function Attribute({
  prospect,
  names,
  label,
}: {
  prospect: DraftProspect;
  names: string[];
  label: string;
}) {
  const attribute = (prospect.attributes ?? []).find((item) =>
    [
      item.name,
      item.displayName,
      item.abbreviation,
      item.label,
      item.abbr,
    ].some((value) => names.includes(String(value ?? "").toLowerCase())),
  );
  return (
    <span className="draft-stat-pill">
      <small>{label}</small>
      <strong>{attribute?.displayValue ?? attribute?.value ?? "—"}</strong>
    </span>
  );
}
export function ProspectCard({
  prospect,
  league,
  label,
  index = 0,
}: {
  prospect: DraftProspect;
  league: string;
  label?: string;
  index?: number;
}) {
  const school =
    prospect.team?.shortDisplayName ||
    prospect.team?.location ||
    prospect.college ||
    prospect.team?.name;
  const content = (
    <>
      <div className="draft-prospect-label">{label ?? `#${index + 1}`}</div>
      <div className="draft-prospect-player">
        <span className="draft-headshot">
          <span aria-hidden="true">◇</span>
          <Image
            src={
              typeof prospect.headshot === "string"
                ? prospect.headshot
                : prospect.headshot?.href
            }
            alt=""
            loading="lazy"
          />
        </span>
        <div>
          <h3>{prospect.displayName || prospect.name || "Unknown Prospect"}</h3>
          <p>
            {[school, draftPosition(prospect, league)]
              .filter(Boolean)
              .join(" • ")}
          </p>
          <p>
            {[
              prospect.displayHeight || prospect.height,
              prospect.displayWeight || prospect.weight,
            ]
              .filter(Boolean)
              .join(" • ")}
          </p>
        </div>
      </div>
      {label ? (
        <div className="draft-stat-row">
          <Attribute
            prospect={prospect}
            names={["overall", "ovr rk"]}
            label="OVR RK"
          />
          <Attribute
            prospect={prospect}
            names={["rank", "pos rk"]}
            label="POS RK"
          />
        </div>
      ) : null}
    </>
  );
  const link = safeURL(prospect.link);
  return link ? (
    <a
      className="draft-prospect-card"
      href={link}
      target="_blank"
      rel="noopener noreferrer"
    >
      {content}
    </a>
  ) : (
    <article className="draft-prospect-card">{content}</article>
  );
}
export default function DraftProspectBoard({
  current,
  league,
  isLive,
}: {
  current?: CurrentDraft;
  league: string;
  isLive?: boolean;
}) {
  const available = Array.isArray(current?.bestAvailablePicks)
    ? current.bestAvailablePicks.slice(0, 12)
    : [];
  const featured = (
    [
      ["Best Available", current?.bestAvailable],
      ["Best Fit", current?.bestFit],
    ] as const
  ).filter(
    (row): row is readonly ["Best Available" | "Best Fit", DraftProspect] =>
      Boolean(row[1] && Object.keys(row[1]).length),
  );
  if (!featured.length && !available.length)
    return (
      <div className="draft-state">
        <h3>Draft board unavailable</h3>
        <p>Current draft board data is not available for this season.</p>
      </div>
    );
  return (
    <section className="draft-prospect-board">
      <header className="draft-board-heading">
        <div>
          <p>Draft Board</p>
          <h3>
            {current?.pickId != null
              ? `Pick ${current.pickId} on the clock`
              : current?.next != null
                ? `Pick ${current.next} up next`
                : "Live draft board"}
          </h3>
        </div>
        {isLive ? <span className="draft-live-badge">● LIVE</span> : null}
      </header>
      <div className="draft-featured">
        {featured.map(([label, prospect]) => (
          <ProspectCard
            key={label}
            label={label}
            prospect={prospect}
            league={league}
          />
        ))}
      </div>
      {available.length ? (
        <>
          <h3 className="draft-available-title">Best Available Picks</h3>
          <div className="draft-available-list">
            {available.map((prospect, index) => (
              <ProspectCard
                key={prospect.id ?? index}
                prospect={prospect}
                index={index}
                league={league}
              />
            ))}
          </div>
        </>
      ) : null}
    </section>
  );
}
