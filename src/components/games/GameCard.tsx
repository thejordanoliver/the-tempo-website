import type {
  GameCardData,
  GameSide,
  TeamIdentity,
} from "../../types/sports.ts";
import Football from "../../../assets/Football.png";
import FootballLight from "../../../assets/FootballDark.png";
import { Link } from "../../app/router.tsx";
import { teamIdentity } from "../../data/teams/teamIdentity.ts";
import ThemeSource from "../ui/ThemeSource.tsx";
import "./GameCard.css";
import TeamLogo from "../teams/TeamLogo.tsx";
import { gameCardModel } from "./gameCardModel.ts";

const footballSource = new URL(Football, import.meta.url).href;
const footballLightSource = new URL(FootballLight, import.meta.url).href;

function Team({
  team,
  side,
  league,
}: {
  team?: TeamIdentity;
  side: GameSide;
  league: string;
}) {
  const name = team?.shortName || team?.name || team?.code || "TBD";
  return (
    <div className={`gc-team gc-${side}`}>
      <div className="gc-logo">
        <TeamLogo team={team} league={league} loading="lazy" />
        <span className="gc-fallback" aria-hidden="true">
          {team?.code || name.slice(0, 3).toUpperCase()}
        </span>
      </div>
      <span className="gc-name" title={name}>
        {team?.rank != null && team.rank > 0 && <small>{team.rank} </small>}
        {name}
      </span>
    </div>
  );
}
export default function GameCard({
  game: source,
  league,
}: {
  game: GameCardData;
  league: string;
}) {
  const game = {
    ...source,
    home: teamIdentity(source.home, league),
    away: teamIdentity(source.away, league),
  };
  const model = gameCardModel(game, league);
  const teamName = (team: TeamIdentity) =>
    team?.shortName || team?.name || team?.code || "TBD";
  const value = (side: GameSide) =>
    model.showRecords ? game[side]?.record || "—" : (game[side]?.score ?? "—");

  const possession = (side: GameSide) =>
    (league === "nfl" || league === "cfb") &&
    model.live &&
    game.situation?.possession != null &&
    game[side]?.id != null &&
    String(game.situation.possession) === String(game[side].id);
  const score = (side: GameSide) => (
    <span className="gc-score-slot">
      <span
        className={`gc-score ${model.showRecords ? "gc-record" : ""} ${model.winner && model.winner !== side ? "gc-loser" : ""}`}
      >
        {value(side)}
      </span>
      {possession(side) && (
        <picture
          className="gc-possession"
          role="img"
          aria-label="Has possession"
        >
          <ThemeSource srcSet={footballLightSource} />
          <img src={footballSource} alt="" width="22" height="22" />
        </picture>
      )}
    </span>
  );
  return (
    <Link
      to={`/game/?league=${encodeURIComponent(league)}&id=${encodeURIComponent(String(game.id))}`}
      className={`tempo-game-card ${model.championship ? "gc-championship" : ""} ${model.headline ? "gc-has-headline" : ""}`}
      aria-label={`${teamName(game.away)} ${value("away")}, ${teamName(game.home)} ${value("home")}. ${model.primary}${model.secondary ? " · " + model.secondary : ""}. View game details.`}
    >
      {model.headline && (
        <span className="gc-headline" title={model.headline}>
          {model.headline}
        </span>
      )}
      <Team team={game.away} side="away" league={league} />
      {score("away")}
      <div className="gc-info">
        <div className={`gc-status ${model.final ? "gc-final" : ""}`}>
          <span>{model.primary}</span>
          {model.secondary && (
            <>
              <span className="gc-status-divider" aria-hidden="true" />
              <span className={model.live ? "gc-clock" : ""}>
                {model.secondary}
              </span>
            </>
          )}
        </div>
        {model.broadcast && (
          <span className="gc-broadcast" title={model.broadcast}>
            {model.broadcast}
          </span>
        )}
        {(league === "nfl" || league === "cfb") &&
          model.live &&
          game.situation?.downDistanceText && (
            <span className="gc-context">
              {game.situation.downDistanceText}
            </span>
          )}
      </div>
      {score("home")}
      <Team team={game.home} side="home" league={league} />
    </Link>
  );
}
