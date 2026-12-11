import type { PlayoffRound } from "../../types/playoffs.ts";
import PlayoffByeCard from "./PlayoffByeCard.tsx";
import PlayoffMatchupCard from "./PlayoffMatchupCard.tsx";
import { useMemo } from "react";
import { getBracketLayout, BRACKET_HEADER_HEIGHT } from "./playoffLayout.ts";
import "./LeaguePlayoffs.css";
export default function LeaguePlayoffs({
  data,
  league,
}: {
  data: { rounds?: PlayoffRound[] };
  league: string;
}) {
  const layout = useMemo(() => getBracketLayout(data.rounds ?? []), [data]);
  const nodes = new Map(layout.nodes.map((node) => [node.key, node]));
  return (
    <div
      className="website-playoffs"
      role="region"
      aria-label={`${league.toUpperCase()} playoff bracket. Scroll horizontally for all rounds.`}
      tabIndex={0}
    >
      <div
        className="playoff-board"
        style={{ width: layout.width, height: layout.height }}
      >
        <svg
          className="playoff-lines"
          width={layout.width}
          height={layout.height}
          aria-hidden="true"
        >
          {layout.nodes
            .filter((node) => node.nextKey)
            .map((node) => {
              const target = node.nextKey ? nodes.get(node.nextKey) : undefined;
              if (!target) return null;
              const right = node.side === "right";
              const x = node.x + (right ? 0 : 216),
                tx = target.x + (right ? 216 : 0),
                y = node.y + BRACKET_HEADER_HEIGHT + 70,
                ty = target.y + BRACKET_HEADER_HEIGHT + 70,
                mid = (x + tx) / 2;
              return (
                <path key={node.key} d={`M${x},${y} H${mid} V${ty} H${tx}`} />
              );
            })}
        </svg>
        {layout.headers.map((header) => (
          <h3
            className="playoff-heading"
            key={header.key}
            style={{ left: header.x }}
          >
            {header.round.name}
          </h3>
        ))}
        {layout.nodes.map((node) => (
          <article
            key={node.key}
            className="playoff-card"
            style={{ left: node.x, top: node.y + BRACKET_HEADER_HEIGHT }}
            aria-label={node.bye ? "First-round bye" : node.matchup?.name}
          >
            {node.bye ? (
              <PlayoffByeCard team={node.bye} />
            ) : (
              <PlayoffMatchupCard matchup={node.matchup} />
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
