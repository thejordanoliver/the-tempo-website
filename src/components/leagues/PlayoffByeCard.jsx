import PlayoffTeamRow from "./PlayoffTeamRow.jsx";
export default function PlayoffByeCard({ team }) {
  return (
    <div className="playoff-card-body">
      <PlayoffTeamRow team={team} bye />
      <aside className="playoff-info">
        <span className="playoff-bye-label">BYE</span>
      </aside>
    </div>
  );
}
