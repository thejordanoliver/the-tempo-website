import type { PlayoffGame, PlayoffSituation } from "../../types/playoffs.ts";
import { getBroadcastDisplay } from "../games/broadcastDisplay.ts";
function periodLabel(period?: number, league?: string) {
  if (period == null) return "";
  const count = league === "nhl" ? 3 : 4;
  if (period > count)
    return period - count === 1 ? "OT" : `${period - count}OT`;
  return ["", "1st", "2nd", "3rd", "4th"][period] ?? String(period);
}
function Bases({ situation }: { situation: PlayoffSituation }) {
  return (
    <div
      className="playoff-bases"
      role="img"
      aria-label={`Bases: first ${situation.onFirst ? "occupied" : "empty"}, second ${situation.onSecond ? "occupied" : "empty"}, third ${situation.onThird ? "occupied" : "empty"}`}
    >
      {(["onThird", "onSecond", "onFirst"] as const).map((base) => (
        <i
          key={base}
          className={`${base}${situation[base] ? " occupied" : ""}`}
        />
      ))}
    </div>
  );
}
export default function PlayoffGameInfo({ game }: { game?: PlayoffGame }) {
  if (!game) return <span className="playoff-date">TBD</span>;
  const parsed = game.date ? new Date(game.date) : null;
  const date = parsed && !Number.isNaN(parsed.getTime()) ? parsed : null;
  const formatted = date?.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
  const description = game.description ?? "";
  const period = periodLabel(game.period, game.league);
  const broadcast = getBroadcastDisplay(game.broadcasts ?? []);
  if (/delay|cancel|postpon|forfeit|suspend|halftime/i.test(description))
    return <span className="playoff-final">{description}</span>;
  if (/end of|end period|end inning/i.test(description))
    return <span className="playoff-clock">{game.detail}</span>;
  if (game.state === "in") {
    if (game.league === "mlb")
      return (
        <>
          <span className="playoff-date">{game.detail}</span>
          {game.situation ? (
            <>
              <Bases situation={game.situation} />
              {game.situation.outs != null ? (
                <span className="playoff-clock">
                  {game.situation.outs} out
                  {game.situation.outs === 1 ? "" : "s"}
                </span>
              ) : null}
            </>
          ) : null}
          <span className="playoff-broadcast">{broadcast}</span>
        </>
      );
    return (
      <>
        {period && game.clock ? (
          <div className="playoff-clock-row">
            <span>{period}</span>
            <i />
            <span className="playoff-clock">{game.clock}</span>
          </div>
        ) : (
          <span className="playoff-clock">{game.detail ?? "Live"}</span>
        )}
        {game.situation?.downDistance ? (
          <span className="playoff-down-distance">
            {game.situation.downDistance}
          </span>
        ) : null}
      </>
    );
  }
  if (game.state === "post")
    return (
      <div className="playoff-status-stack playoff-final">
        <span>{game.detail ?? "Final"}</span>
        {date ? <span>{formatted}</span> : null}
      </div>
    );
  return (
    <div className="playoff-status-stack">
      <span>{formatted ?? "TBD"}</span>
      <span>
        {game.detail?.includes("TBD")
          ? "TBD"
          : date
            ? date.toLocaleTimeString("en-US", {
                hour: "numeric",
                minute: "2-digit",
              })
            : "TBD"}
      </span>
      {game.league === "mlb" ? (
        <span className="playoff-broadcast">{broadcast}</span>
      ) : null}
    </div>
  );
}
