import PlayoffTeamRow from "./PlayoffTeamRow.jsx";
import PlayoffGameInfo from "./PlayoffGameInfo.jsx";
export default function PlayoffMatchupCard({ matchup }) {
  return (
    <>
      {matchup?.headline ? (
        <div className="playoff-headline">{matchup.headline}</div>
      ) : null}
      <div className="playoff-card-body">
        <div className="playoff-teams">
          {[0, 1].map((index) => (
            <PlayoffTeamRow
              key={index}
              team={matchup?.teams[index] ?? null}
              matchup={matchup}
            />
          ))}
        </div>
        <aside className="playoff-info">
          <PlayoffGameInfo game={matchup?.currentGame} />
        </aside>
      </div>
    </>
  );
}
